import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "./client";

describe("Supabase compatibility mutations", () => {
  beforeEach(() => {
    Object.assign(window, {
      Clerk: {
        session: {
          getToken: vi.fn().mockResolvedValue("test-token"),
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps insert().select().single() as a POST and returns the inserted row", async () => {
    const inserted = { id: "vehicle-1", name: "4Runner" };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([inserted]),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await supabase
      .from("vehicle_profiles")
      .insert([{ name: "4Runner" }])
      .select()
      .single();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/db/vehicle_profiles",
      expect.objectContaining({ method: "POST" }),
    );
    expect(result).toEqual({ data: inserted, error: null });
  });

  it("keeps update().select().single() as a PATCH and returns the updated row", async () => {
    const updated = { id: "vehicle-1", name: "4Runner Limited" };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([updated]),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await supabase
      .from("vehicle_profiles")
      .update({ name: "4Runner Limited" })
      .eq("id", "vehicle-1")
      .select()
      .single();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/db/vehicle_profiles?eq_id=vehicle-1",
      expect.objectContaining({ method: "PATCH" }),
    );
    expect(result).toEqual({ data: updated, error: null });
  });

  it("surfaces a vehicle-profile update that did not persist", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
      json: vi.fn().mockResolvedValue({ error: "Vehicle profile not found" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await supabase
      .from("vehicle_profiles")
      .update({ name: "Not persisted" })
      .eq("id", "missing-profile")
      .select()
      .single();

    expect(result.data).toBeNull();
    expect(result.error).toEqual(new Error("Vehicle profile not found"));
  });

  it("never reuses cached authenticated database reads", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([]),
    });
    vi.stubGlobal("fetch", fetchMock);

    await supabase.from("vehicle_profiles").select("*");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/db/vehicle_profiles?",
      expect.objectContaining({ cache: "no-store" }),
    );
  });
});