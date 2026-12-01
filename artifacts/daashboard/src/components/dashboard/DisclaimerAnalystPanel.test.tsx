import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  invoke: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "photo-test-user" } }),
}));
vi.mock("@/hooks/useVehicleProfiles", () => ({
  useVehicleProfiles: () => ({ profiles: [] }),
}));
vi.mock("@/hooks/useHasPurchased", () => ({
  useHasPurchased: () => ({ hasPurchased: true, loading: false }),
}));
vi.mock("@/integrations/supabase/client", () => {
  const query = {
    eq: () => query,
    order: () => query,
    then: (resolve: (value: { data: unknown[]; error: null }) => unknown) =>
      Promise.resolve({ data: [], error: null }).then(resolve),
  };
  return {
    supabase: {
      from: () => ({ select: () => query }),
      functions: { invoke: state.invoke },
    },
  };
});

import { DisclaimerAnalystPanel } from "./DisclaimerAnalystPanel";

describe("Disclaimer Analyst camera-roll photo flow", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  beforeEach(() => {
    state.invoke.mockReset();
    state.invoke.mockImplementation(async (name: string, options: { body?: Record<string, unknown> }) => {
      if (name === "disclaimer-proofs/request-upload") {
        return { data: { uploadURL: "https://storage.example/upload", objectPath: "/objects/disclaimer-proofs/00000000-0000-4000-8000-000000000001" }, error: null };
      }
      if (name === "disclaimer-proofs") {
        return { data: { id: "proof-1" }, error: null };
      }
      if (name === "daash-disclaimer-analyst") {
        expect(options.body?.proofId).toBe("proof-1");
        return { data: { content: "**Text I could read:** Price excludes dealer fees.", citations: [] }, error: null };
      }
      throw new Error(`Unexpected function ${name}`);
    });
    vi.stubGlobal("fetch", vi.fn(async (url: string) => ({
      ok: url === "https://storage.example/upload",
    })));
    vi.stubGlobal("URL", Object.assign(URL, {
      createObjectURL: vi.fn(() => "blob:photo-preview"),
      revokeObjectURL: vi.fn(),
    }));
  });

  it("uploads the selected photo and sends its owned proof to vision analysis", async () => {
    const { container } = render(<DisclaimerAnalystPanel vehicleProfileId="vehicle-1" vehicleName="Test Vehicle" />);
    const file = new File([new Uint8Array([0xff, 0xd8, 0xff, 0x00])], "dealer-photo.jpg", { type: "image/jpeg" });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toContain("image/*");
    fireEvent.change(input, { target: { files: [file] } });

    expect(await screen.findByText("dealer-photo.jpg")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Analyze disclaimer" }));

    await waitFor(() => {
      expect(state.invoke).toHaveBeenCalledWith(
        "daash-disclaimer-analyst",
        expect.objectContaining({ body: expect.objectContaining({ proofId: "proof-1" }) }),
      );
    });
    await waitFor(() => expect(container.textContent).toContain("Price excludes dealer fees."));
    expect(state.invoke).toHaveBeenCalledWith("disclaimer-proofs", {
      body: expect.objectContaining({ vehicleProfileId: "vehicle-1", fileType: "image/jpeg" }),
    });
    expect(fetch).toHaveBeenCalledWith("https://storage.example/upload", expect.objectContaining({ method: "PUT", body: file }));
  });

  it("converts a phone HEIC photo to JPEG before uploading", async () => {
    vi.stubGlobal("Image", class {
      naturalWidth = 3000;
      naturalHeight = 2000;
      src = "";
      decode = async () => {};
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
      callback(new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: "image/jpeg" }));
    });

    const { container } = render(<DisclaimerAnalystPanel vehicleProfileId="vehicle-1" />);
    const file = new File([new Uint8Array([1, 2, 3])], "phone.HEIC", { type: "image/heic" });
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
    expect(await screen.findByText("phone.jpg")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Analyze disclaimer" }));

    await waitFor(() => {
      expect(state.invoke).toHaveBeenCalledWith("disclaimer-proofs/request-upload", {
        body: expect.objectContaining({ fileName: "phone.jpg", fileType: "image/jpeg" }),
      });
      expect(state.invoke).toHaveBeenCalledWith(
        "daash-disclaimer-analyst",
        expect.objectContaining({ body: expect.objectContaining({ proofId: "proof-1" }) }),
      );
    });
  });
});