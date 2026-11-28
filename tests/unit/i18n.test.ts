import { describe, expect, it } from "vitest";
import { isLocalizable, localizePath, stripLocale } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";

describe("localizePath", () => {
  it("leaves English paths alone", () => {
    expect(localizePath("/cars-for-sale/", "en")).toBe("/cars-for-sale/");
  });
  it("prefixes public paths in Arabic", () => {
    expect(localizePath("/", "ar")).toBe("/ar/");
    expect(localizePath("/cars-for-sale/?make=toyota", "ar")).toBe("/ar/cars-for-sale/?make=toyota");
  });
  it("never prefixes accounts, dashboards, APIs or external links", () => {
    for (const p of ["/login/", "/dashboard/", "/admin/listings/", "/api/x", "https://wa.me/1", "//cdn.example.com/a"]) {
      expect(localizePath(p, "ar")).toBe(p);
    }
  });
  it("does not double-prefix", () => {
    expect(localizePath("/ar/terms/", "ar")).toBe("/ar/terms/");
  });
});

describe("stripLocale", () => {
  it("returns the English path", () => {
    expect(stripLocale("/ar/")).toBe("/");
    expect(stripLocale("/ar/terms/")).toBe("/terms/");
    expect(stripLocale("/en/terms/")).toBe("/terms/");
    expect(stripLocale("/arabic-cars/")).toBe("/arabic-cars/");
  });
});

describe("isLocalizable", () => {
  it("separates public pages from app areas", () => {
    expect(isLocalizable("/cars-for-sale/")).toBe(true);
    expect(isLocalizable("/dealer-dashboard/leads/")).toBe(false);
    expect(isLocalizable("/sitemap.xml")).toBe(false);
  });
});

describe("dictionaries", () => {
  const keys = (o: object, p = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [p + k] : keys(v, `${p}${k}.`)));
  it("Arabic covers every English key", () => {
    expect(keys(dictionaries.ar).sort()).toEqual(keys(dictionaries.en).sort());
  });
});
