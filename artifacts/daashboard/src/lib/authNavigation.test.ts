import { describe, expect, it } from "vitest";
import {
  buildAuthPath,
  clearPendingBetaIntent,
  getSafeRedirect,
  readPendingBetaIntent,
  savePendingBetaIntent,
} from "./authNavigation";

describe("auth navigation", () => {
  it("preserves safe in-app destinations", () => {
    expect(getSafeRedirect("/upgrade?source=landing#plans")).toBe(
      "/upgrade?source=landing#plans",
    );
  });

  it("rejects external and recursive auth destinations", () => {
    expect(getSafeRedirect("https://malicious.example")).toBe("/daashboard");
    expect(getSafeRedirect("//malicious.example")).toBe("/daashboard");
    expect(getSafeRedirect("/sign-in")).toBe("/daashboard");
  });

  it("builds an encoded Clerk entry URL", () => {
    expect(buildAuthPath("/sign-up", "/upgrade?source=landing")).toBe(
      "/sign-up?redirect=%2Fupgrade%3Fsource%3Dlanding",
    );
  });

  it("keeps a beta token for the completed Clerk handoff", () => {
    clearPendingBetaIntent();
    expect(savePendingBetaIntent(" beta-abc ", "/upgrade")).toBe(true);
    expect(readPendingBetaIntent()).toMatchObject({
      token: "BETA-ABC",
      redirectTo: "/upgrade",
    });
    clearPendingBetaIntent();
    expect(readPendingBetaIntent()).toBeNull();
  });
});