import { describe, expect, it } from "vitest";
import {
  ignitionProgressRequestSchema,
  mergeIgnitionProgress,
} from "./ignitionProgress";

describe("Ignition Index progress contract", () => {
  it("merges topic and tool completions without duplicates", () => {
    expect(
      mergeIgnitionProgress(
        {
          readTopics: ["car-budgets"],
          toolsUsed: ["affordability"],
        },
        {
          read_topics: ["car-budgets", "hidden-costs"],
          tools_used: ["affordability", "interest-rate"],
        },
      ),
    ).toEqual({
      readTopics: ["car-budgets", "hidden-costs"],
      toolsUsed: ["affordability", "interest-rate"],
    });
  });

  it("only accepts known completion actions and tools", () => {
    expect(
      ignitionProgressRequestSchema.safeParse({
        action: "merge",
        read_topics: ["car-budgets"],
        tools_used: ["affordability"],
      }).success,
    ).toBe(true);
    expect(
      ignitionProgressRequestSchema.safeParse({
        action: "merge",
        read_topics: [],
        tools_used: ["unknown-tool"],
      }).success,
    ).toBe(false);
  });
});