import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

export interface Dealership {
  id: string;
  user_id: string;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  salesperson_name: string | null;
  salesperson_phone: string | null;
  salesperson_email: string | null;
  created_at: string;
  updated_at: string;
}

export const useDealerships = () => {
  const [dealerships, setDealerships] = useState<Dealership[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchDealerships = async () => {
    if (!user) {
      setDealerships([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("dealerships")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDealerships((data as Dealership[]) || []);
    } catch (error) {
      console.error("Error fetching dealerships:", error);
    } finally {
      setLoading(false);
    }
  };

  const createDealership = async (dealership: Omit<Dealership, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (!user) return { data: null, error: new Error("Not authenticated") };

    try {
      const { data, error } = await supabase
        .from("dealerships")
        .insert([{ ...dealership, user_id: user.id } as any])
        .select()
        .single();

      if (error) throw error;
      setDealerships((prev) => [data as Dealership, ...prev]);
      return { data: data as Dealership, error: null };
    } catch (error) {
      console.error("Error creating dealership:", error);
      return { data: null, error };
    }
  };

  const updateDealership = async (id: string, updates: Partial<Dealership>) => {
    try {
      const { data, error } = await supabase
        .from("dealerships")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      setDealerships((prev) =>
        prev.map((d) => (d.id === id ? (data as Dealership) : d))
      );
      return { data: data as Dealership, error: null };
    } catch (error) {
      console.error("Error updating dealership:", error);
      return { data: null, error };
    }
  };

  const deleteDealership = async (id: string) => {
    try {
      const { error } = await supabase
        .from("dealerships")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setDealerships((prev) => prev.filter((d) => d.id !== id));
      return { error: null };
    } catch (error) {
      console.error("Error deleting dealership:", error);
      return { error };
    }
  };

  useEffect(() => {
    fetchDealerships();
  }, [user]);

  return {
    dealerships,
    loading,
    createDealership,
    updateDealership,
    deleteDealership,
    refetch: fetchDealerships,
  };
};
