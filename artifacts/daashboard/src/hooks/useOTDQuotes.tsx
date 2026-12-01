import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface OTDQuote {
  id: string;
  vehicle_profile_id: string;
  upload_name: string;
  file_name: string;
  file_url: string;
  file_type: string;
  file_size: number | null;
  created_at: string;
}

export function useOTDQuotes(vehicleProfileId?: string) {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<OTDQuote[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuotes = async () => {
    if (!vehicleProfileId || !user) {
      setQuotes([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("otd_quotes")
      .select("*")
      .eq("vehicle_profile_id", vehicleProfileId)
      .order("created_at", { ascending: false });

    if (error) console.error("Error fetching OTD quotes:", error);
    else setQuotes(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchQuotes();
  }, [vehicleProfileId, user]);

  const uploadQuote = async (
    file: File,
    uploadName: string
  ): Promise<{ error: Error | null }> => {
    if (!vehicleProfileId || !user) {
      return { error: new Error("Not authenticated or no vehicle profile") };
    }
    let uploadedPath: string | undefined;
    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}/${vehicleProfileId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

      const { error: uploadError, data: uploadData } = await supabase.storage
        .from("otd-quotes")
        .upload(filePath, file);
      if (uploadError) throw uploadError;
      uploadedPath = uploadData?.path;

      const { error: dbError } = await supabase.from("otd_quotes").insert({
        vehicle_profile_id: vehicleProfileId,
        upload_name: uploadName,
        file_name: file.name,
        file_url: filePath,
        file_type: file.type,
        file_size: file.size,
      });
      if (dbError) {
        if (uploadedPath) await supabase.storage.from("otd-quotes").remove([uploadedPath]);
        throw dbError;
      }

      await fetchQuotes();
      return { error: null };
    } catch (err) {
      console.error("Error uploading OTD quote:", err);
      return { error: err as Error };
    }
  };

  const deleteQuote = async (
    quoteId: string,
    fileUrl: string
  ): Promise<{ error: Error | null }> => {
    if (!user) return { error: new Error("Not authenticated") };
    try {
      const { error: storageError } = await supabase.storage
        .from("otd-quotes")
        .remove([fileUrl]);
      if (storageError) throw storageError;
      const { error: dbError } = await supabase
        .from("otd_quotes")
        .delete()
        .eq("id", quoteId);
      if (dbError) throw dbError;
      await fetchQuotes();
      return { error: null };
    } catch (err) {
      console.error("Error deleting OTD quote:", err);
      return { error: err as Error };
    }
  };

  return { quotes, loading, uploadQuote, deleteQuote, refetch: fetchQuotes };
}
