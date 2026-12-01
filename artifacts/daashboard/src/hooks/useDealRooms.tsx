import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface DealRoom {
  id: string;
  userId: string;
  name: string;
  status: string;
  registrationZip: string | null;
  financingPreference: string | null;
  creditTier: string | null;
  tradeInVehicle: string | null;
  tradeInVin: string | null;
  tradeInMileage: number | null;
  tradeInPayoff: number | null;
  tradeInValue: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DealRoomVehicle {
  id: string;
  userId: string;
  dealRoomId: string;
  vehicleProfileId: string | null;
  modelYear: number | null;
  make: string | null;
  model: string | null;
  trim: string | null;
  vin: string | null;
  stockNumber: string | null;
  mustHaveOptions: string[] | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  targetPrice: number | null;
  isPreferred: boolean;
}

export interface DealerThread {
  id: string;
  userId: string;
  dealRoomId: string;
  dealRoomVehicleId: string | null;
  dealershipName: string;
  dealershipEmail: string | null;
  dealershipCity: string | null;
  dealershipState: string | null;
  vehicleVin: string | null;
  stockNumber: string | null;
  status: string;
  subject: string | null;
  draftBody: string | null;
  sentAt: string | null;
  providerThreadId: string | null;
  lastReplyAt: string | null;
  botDeflected: boolean;
}

export interface DealRoomQuote {
  id: string;
  userId: string;
  dealRoomId: string;
  dealerThreadId: string | null;
  dealershipName: string;
  currency: string;
  msrp: number | null;
  dealerDiscount: number | null;
  unconditionalRebates: number | null;
  conditionalIncentives: Array<{ name: string; amount: number; eligibility: string; claimedByBuyer?: boolean }> | null;
  dealerAddOns: number | null;
  documentationFee: number | null;
  taxes: number | null;
  titleAndRegistration: number | null;
  otherFees: number | null;
  quotedOutTheDoor: number | null;
  quotedApr: number | null;
  termMonths: number | null;
  extractionConfidence: number | null;
  evidence: Array<{ field: string; excerpt: string; confidence: number }> | null;
  unresolvedFields: string[] | null;
  sourceDocumentId: string | null;
}

type RoomInput = Omit<DealRoom, "id" | "userId" | "createdAt" | "updatedAt">;
type CandidateInput = Omit<DealRoomVehicle, "id" | "userId">;
type DealerInput = Omit<DealerThread, "id" | "userId" | "sentAt" | "providerThreadId" | "lastReplyAt" | "botDeflected">;
type DealerPatch = Partial<DealerInput> & Pick<DealerThread, "lastReplyAt">;
type QuoteInput = Omit<DealRoomQuote, "id" | "userId">;

export function useDealRooms() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<DealRoom[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setRooms([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("deal_rooms")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (!error) setRooms((data as DealRoom[]) ?? []);
    setLoading(false);
    return { error };
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createRoom = async (input: RoomInput) => {
    if (!user) return { data: null, error: new Error("Not authenticated") };
    const { data, error } = await supabase
      .from("deal_rooms")
      .insert({ ...input, user_id: user.id })
      .select()
      .single();
    if (!error && data) setRooms((current) => [data as DealRoom, ...current]);
    return { data: (data as DealRoom | null) ?? null, error };
  };

  const updateRoom = async (id: string, updates: Partial<RoomInput>) => {
    if (!user) return { data: null, error: new Error("Not authenticated") };
    const { data, error } = await supabase
      .from("deal_rooms")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (!error && data) {
      setRooms((current) => current.map((room) => room.id === id ? data as DealRoom : room));
    }
    return { data: (data as DealRoom | null) ?? null, error };
  };

  const deleteRoom = async (id: string) => {
    const { error } = await supabase.from("deal_rooms").delete().eq("id", id);
    if (!error) setRooms((current) => current.filter((room) => room.id !== id));
    return { error };
  };

  const loadRoomData = async (dealRoomId: string) => {
    const [vehicles, threads, quotes] = await Promise.all([
      supabase.from("deal_room_vehicles").select("*").eq("deal_room_id", dealRoomId).order("created_at"),
      supabase.from("dealer_threads").select("*").eq("deal_room_id", dealRoomId).order("created_at"),
      supabase.from("deal_room_quotes").select("*").eq("deal_room_id", dealRoomId).order("created_at"),
    ]);
    const error = vehicles.error ?? threads.error ?? quotes.error;
    return {
      data: error ? null : {
        vehicles: (vehicles.data as DealRoomVehicle[]) ?? [],
        threads: (threads.data as DealerThread[]) ?? [],
        quotes: (quotes.data as DealRoomQuote[]) ?? [],
      },
      error,
    };
  };

  const addCandidate = async (input: CandidateInput) => {
    const { data, error } = await supabase.from("deal_room_vehicles")
      .insert(input).select().single();
    return { data: (data as DealRoomVehicle | null) ?? null, error };
  };

  const addDealerThread = async (input: DealerInput) => {
    const { data, error } = await supabase.from("dealer_threads")
      .insert(input).select().single();
    return { data: (data as DealerThread | null) ?? null, error };
  };

  const updateDealerThread = async (id: string, updates: DealerPatch) => {
    const { data, error } = await supabase.from("dealer_threads")
      .update(updates).eq("id", id).select().single();
    return { data: (data as DealerThread | null) ?? null, error };
  };

  const addQuote = async (input: QuoteInput) => {
    const { data, error } = await supabase.from("deal_room_quotes")
      .insert(input).select().single();
    return { data: (data as DealRoomQuote | null) ?? null, error };
  };

  return { rooms, loading, refresh, createRoom, updateRoom, deleteRoom, loadRoomData, addCandidate, addDealerThread, updateDealerThread, addQuote };
}
