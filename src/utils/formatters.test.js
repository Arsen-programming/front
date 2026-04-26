import { describe, expect, it } from "vitest";

import { formatPrice, statusTone } from "./formatters";

describe("formatters", () => {
  it("formats prices with currency suffix", () => {
    expect(formatPrice(18000)).toContain("18");
    expect(formatPrice(18000)).toContain("₸");
  });

  it("maps statuses to visual tones", () => {
    expect(statusTone("Approved")).toBe("approved");
    expect(statusTone("Rejected")).toBe("rejected");
    expect(statusTone("Pending")).toBe("pending");
  });
});
