import { describe, expect, it } from "vitest";
import { translations } from "./translations";

const ptKeys = Object.keys(translations.pt).sort();
const enKeys = Object.keys(translations.en).sort();

describe("translations", () => {
  it("has the same keys in Portuguese and English", () => {
    expect(ptKeys).toEqual(enKeys);
  });

  it("does not contain em or en dash separators", () => {
    for (const [lang, values] of Object.entries(translations)) {
      for (const [key, value] of Object.entries(values)) {
        expect(`${lang}:${key}:${value}`).not.toMatch(/[—–]/);
      }
    }
  });

  it("covers the navigation groups used by the internal shell", () => {
    for (const key of ["nav.groupOperations", "nav.groupIntelligence", "nav.groupGovernance", "nav.groupAccount", "nav.openMenu", "nav.closeMenu", "nav.skip"]) {
      expect(translations.pt[key]).toBeTruthy();
      expect(translations.en[key]).toBeTruthy();
    }
  });

  it("contains no unresolved placeholder text", () => {
    for (const [lang, values] of Object.entries(translations)) {
      for (const [key, value] of Object.entries(values)) {
        expect(`${lang}:${key}:${value}`).not.toMatch(/\b(undefined|null|TODO|FIXME)\b/i);
      }
    }
  });
});
