import { describe, expect, it } from "vitest";
import { activeFilterCount, expandSynonyms, parseFilters, toQueryString } from "@/lib/search/filters";

describe("parseFilters", () => {
  it("keeps valid values and coerces numbers", () => {
    expect(parseFilters({ make: "toyota", price_max: "50000", page: "2" })).toEqual({ make: "toyota", price_max: 50000, page: 2 });
  });
  it("drops invalid values without failing the rest", () => {
    expect(parseFilters({ make: "Toyota!!", body: "boat", year_min: "-1", fuel: "electric" })).toEqual({ fuel: "electric" });
  });
  it("uses the first value of repeated params", () => {
    expect(parseFilters({ emirate: ["dubai", "sharjah"] })).toEqual({ emirate: "dubai" });
  });
});

describe("toQueryString", () => {
  it("omits preset values, page 1 and default sort", () => {
    expect(toQueryString({ condition: "used", make: "nissan", page: 1, sort: "newest" }, { condition: "used" })).toBe("?make=nissan");
  });
  it("returns empty string with no filters", () => expect(toQueryString({})).toBe(""));
});

describe("activeFilterCount", () => {
  it("ignores preset, page and sort", () => {
    expect(activeFilterCount({ condition: "used", make: "bmw", page: 3, sort: "price_asc" }, { condition: "used" })).toBe(1);
  });
});

describe("expandSynonyms", () => {
  const syn = { lc300: "land cruiser", "g wagon": "g-class", "pre-owned": "used" };
  it("replaces whole terms", () => expect(expandSynonyms("LC300 VXR", syn)).toBe("land cruiser vxr"));
  it("handles multi-word terms", () => expect(expandSynonyms("black g wagon", syn)).toBe("black g-class"));
  it("leaves partial words alone", () => expect(expandSynonyms("lc3000", syn)).toBe("lc3000"));
});
