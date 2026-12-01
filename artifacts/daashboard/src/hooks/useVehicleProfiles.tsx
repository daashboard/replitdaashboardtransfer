import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

export interface VehicleProfile {
  id: string;
  user_id: string;
  name: string;
  condition: "new" | "pre-owned" | null;
  acquisition_type: "lease" | "finance" | "cash" | null;
  model_year: number | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  stock_number: string | null;
  vin: string | null;
  wants: string | null;
  needs: string | null;
  dealership_name: string | null;
  dealership_address: string | null;
  dealership_city: string | null;
  dealership_state: string | null;
  salesperson_name: string | null;
  salesperson_phone: string | null;
  salesperson_email: string | null;
  trade_in_vehicle: string | null;
  trade_in_value: number | null;
  trade_in_valuation_notes: string | null;
  trade_in_payoff: number | null;
  valuation_links: string[] | null;
  review_links: string[] | null;
  image_url: string | null;
  current_progress: number;
  notes: string | null;
  test_drive_notes: string | null;
  credit_score: number | null;
  credit_bureau: string | null;
  vin_tracking_enabled: boolean;
  dealership_id: string | null;
  dealer_listing_url: string | null;
  exterior_color: string | null;
  interior_color: string | null;
  drivetrain: string | null;
  transmission: string | null;
  engine: string | null;
  fuel_efficiency: string | null;
  created_at: string;
  updated_at: string;
}

export const useVehicleProfiles = () => {
  const [profiles, setProfiles] = useState<VehicleProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProfiles = async () => {
    if (!user) {
      setProfiles([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("vehicle_profiles")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProfiles(data as VehicleProfile[] || []);
    } catch (error) {
      console.error("Error fetching vehicle profiles:", error);
      toast.error("Failed to load vehicle profiles");
    } finally {
      setLoading(false);
    }
  };

  const createProfile = async (profile: Omit<VehicleProfile, 'id' | 'user_id' | 'created_at' | 'updated_at'> & { name: string }) => {
    if (!user) return { error: new Error("Not authenticated") };

    try {
      const { data: response, error } = await supabase.functions.invoke(
        "create-vehicle-profile",
        { body: profile },
      );

      if (error) throw error;
      const data = response?.profile;
      if (!data || typeof data !== "object" || !("id" in data)) {
        throw new Error("The server did not verify the saved vehicle profile");
      }
      setProfiles((prev) => [data as VehicleProfile, ...prev]);
      return { data, error: null };
    } catch (error) {
      console.error("Error creating vehicle profile:", error);
      return { data: null, error };
    }
  };

  const updateProfile = async (id: string, updates: Partial<VehicleProfile>) => {
    try {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("vehicle_profiles")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      if (!data || data.id !== id || data.user_id !== user.id) {
        throw new Error("The database did not confirm the vehicle profile update");
      }
      setProfiles((prev) =>
        prev.map((p) => (p.id === id ? (data as VehicleProfile) : p))
      );
      return { data: data as VehicleProfile, error: null };
    } catch (error) {
      console.error("Error updating vehicle profile:", error);
      return { data: null, error };
    }
  };

  const deleteProfile = async (id: string) => {
    try {
      const { error } = await supabase
        .from("vehicle_profiles")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      return { error: null };
    } catch (error) {
      console.error("Error deleting vehicle profile:", error);
      return { error };
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, [user]);

  return {
    profiles,
    loading,
    createProfile,
    updateProfile,
    deleteProfile,
    refetch: fetchProfiles,
  };
};
