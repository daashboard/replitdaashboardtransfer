import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ComparableListing {
  id: string;
  vehicle_profile_id: string;
  url: string;
  title: string | null;
  price: number | null;
  notes: string | null;
  created_at: string;
}

export const useComparableListings = (vehicleProfileId: string | undefined) => {
  const [listings, setListings] = useState<ComparableListing[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchListings = async () => {
    if (!vehicleProfileId) {
      setListings([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("comparable_listings")
        .select("*")
        .eq("vehicle_profile_id", vehicleProfileId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setListings(data as ComparableListing[] || []);
    } catch (error) {
      console.error("Error fetching comparable listings:", error);
      toast.error("Failed to load comparable listings");
    } finally {
      setLoading(false);
    }
  };

  const addListing = async (listing: Omit<ComparableListing, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from("comparable_listings")
        .insert([listing])
        .select()
        .single();

      if (error) throw error;
      setListings((prev) => [data as ComparableListing, ...prev]);
      return { data, error: null };
    } catch (error) {
      console.error("Error adding comparable listing:", error);
      return { data: null, error };
    }
  };

  const updateListing = async (id: string, updates: Partial<ComparableListing>) => {
    try {
      const { data, error } = await supabase
        .from("comparable_listings")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      setListings((prev) =>
        prev.map((l) => (l.id === id ? (data as ComparableListing) : l))
      );
      return { data, error: null };
    } catch (error) {
      console.error("Error updating comparable listing:", error);
      return { data: null, error };
    }
  };

  const deleteListing = async (id: string) => {
    try {
      const { error } = await supabase
        .from("comparable_listings")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setListings((prev) => prev.filter((l) => l.id !== id));
      return { error: null };
    } catch (error) {
      console.error("Error deleting comparable listing:", error);
      return { error };
    }
  };

  useEffect(() => {
    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicleProfileId]);

  return {
    listings,
    loading,
    addListing,
    updateListing,
    deleteListing,
    refetch: fetchListings,
  };
};
