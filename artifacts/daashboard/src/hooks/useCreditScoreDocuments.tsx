import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface CreditScoreDocument {
  id: string;
  vehicle_profile_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number | null;
  notes: string | null;
  created_at: string;
}

export function useCreditScoreDocuments(vehicleProfileId?: string) {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<CreditScoreDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = async () => {
    if (!vehicleProfileId || !user) {
      setDocuments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from("credit_score_documents")
      .select("*")
      .eq("vehicle_profile_id", vehicleProfileId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching credit score documents:", error);
    } else {
      setDocuments(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDocuments();
  }, [vehicleProfileId, user]);

  const uploadDocument = async (
    file: File,
    notes?: string
  ): Promise<{ error: Error | null }> => {
    if (!vehicleProfileId || !user) {
      return { error: new Error("Not authenticated or no vehicle profile") };
    }

    let uploadedPath: string | undefined;
    try {
      // Upload file to storage
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${vehicleProfileId}/${Date.now()}.${fileExt}`;

      const { error: uploadError, data: uploadData } = await supabase.storage
        .from("credit-score-documents")
        .upload(fileName, file);

      if (uploadError) throw uploadError;
      uploadedPath = uploadData?.path;

      // Store the file path (not public URL) - signed URLs will be generated on demand
      const { error: dbError } = await supabase
        .from("credit_score_documents")
        .insert({
          vehicle_profile_id: vehicleProfileId,
          file_name: file.name,
          file_url: fileName,
          file_type: file.type,
          file_size: file.size,
          notes: notes || null,
        });

      if (dbError) {
        if (uploadedPath) await supabase.storage.from("credit-score-documents").remove([uploadedPath]);
        throw dbError;
      }

      await fetchDocuments();
      return { error: null };
    } catch (err) {
      console.error("Error uploading document:", err);
      return { error: err as Error };
    }
  };

  const deleteDocument = async (
    documentId: string,
    fileUrl: string
  ): Promise<{ error: Error | null }> => {
    if (!user) {
      return { error: new Error("Not authenticated") };
    }

    try {
      // file_url now stores the path, not full URL
      const filePath = fileUrl;
      const { error: storageError } = await supabase.storage
        .from("credit-score-documents")
        .remove([filePath]);
      if (storageError) throw storageError;

      // Delete database record
      const { error: dbError } = await supabase
        .from("credit_score_documents")
        .delete()
        .eq("id", documentId);

      if (dbError) throw dbError;

      await fetchDocuments();
      return { error: null };
    } catch (err) {
      console.error("Error deleting document:", err);
      return { error: err as Error };
    }
  };

  return {
    documents,
    loading,
    uploadDocument,
    deleteDocument,
    refetch: fetchDocuments,
  };
}
