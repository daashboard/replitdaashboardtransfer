import { describe, expect, it } from "vitest";
import {
  blogMetadataRequestSchema,
  blogMetadataSchema,
} from "./blogMetadata";

const validMetadata = {
  title: "How Dealer Add-Ons Affect Your Out-the-Door Price",
  slug: "dealer-add-ons-out-the-door-price",
  excerpt:
    "Dealer add-ons can raise a vehicle's out-the-door price. Learn which charges to question before signing.",
  category: "Consumer Education",
  tags: ["dealer add-ons", "out-the-door price", "car buying"],
};

describe("blog metadata schemas", () => {
  it("accepts bounded Markdown and complete generated metadata", () => {
    expect(
      blogMetadataRequestSchema.safeParse({
        markdown:
          "# Dealer add-ons\n\nDealer add-ons increase the total price a shopper pays and should be reviewed before signing.",
      }).success,
    ).toBe(true);
    expect(blogMetadataSchema.parse(validMetadata)).toEqual(validMetadata);
  });

  it("rejects unsafe slugs and duplicate tags", () => {
    expect(
      blogMetadataSchema.safeParse({
        ...validMetadata,
        slug: "../dealer add-ons",
      }).success,
    ).toBe(false);
    expect(
      blogMetadataSchema.safeParse({
        ...validMetadata,
        tags: ["car buying", "Car Buying", "dealer fees"],
      }).success,
    ).toBe(false);
  });

  it("rejects tags that cannot be serialized safely by the form", () => {
    expect(
      blogMetadataSchema.safeParse({
        ...validMetadata,
        tags: ["fees, taxes", "car buying", "dealer add-ons"],
      }).success,
    ).toBe(false);
  });

  it("rejects extra fields and overlong excerpts", () => {
    expect(
      blogMetadataSchema.safeParse({
        ...validMetadata,
        excerpt: "x".repeat(241),
      }).success,
    ).toBe(false);
    expect(
      blogMetadataSchema.safeParse({
        ...validMetadata,
        articleRewrite: "unapproved content",
      }).success,
    ).toBe(false);
  });
});