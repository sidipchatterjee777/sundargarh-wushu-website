import { describe, expect, it } from "vitest";
import { isSafeUrl } from "./url";

describe("isSafeUrl", () => {
  it("accepts a valid https URL", () => {
    expect(isSafeUrl("https://www.wushuodisha.org")).toBe(true);
  });

  it("accepts a valid tel URL", () => {
    expect(isSafeUrl("tel:+919000000000")).toBe(true);
  });

  it("accepts a valid mailto URL", () => {
    expect(isSafeUrl("mailto:info@example.org")).toBe(true);
  });

  it("rejects javascript: URLs", () => {
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
  });

  it("rejects empty values", () => {
    expect(isSafeUrl("")).toBe(false);
    expect(isSafeUrl("   ")).toBe(false);
    expect(isSafeUrl(undefined)).toBe(false);
    expect(isSafeUrl(null)).toBe(false);
  });

  it("rejects invalid malformed URLs", () => {
    expect(isSafeUrl("not a valid url")).toBe(false);
  });

  it("rejects unsafe data: URLs", () => {
    expect(isSafeUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
  });
});
