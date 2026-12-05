import { describe, expect, it } from "vitest";
import { parsePage } from "../../src/modules/pages/pages.service.js";
import { termsAndConditions } from "../../../frontend/src/features/legal/data/terms-and-conditions.js";
import { privacyPolicy } from "../../../frontend/src/features/legal/data/privacy-policy.js";
import { travelGuide } from "../../../frontend/src/features/travel-guide/data/travel-guide.js";
import { aboutEthiopia } from "../../../frontend/src/features/about-ethiopia/data/about-ethiopia.js";

describe("legal pages", () => {
  it("accepts the website's original documents unchanged", () => {
    expect(parsePage("termsAndConditions", termsAndConditions)).toEqual(termsAndConditions);
    expect(parsePage("privacyPolicy", privacyPolicy)).toEqual(privacyPolicy);
  });

  it("rejects empty text and unknown block types", () => {
    expect(() =>
      parsePage("privacyPolicy", {
        title: "Privacy",
        intro: [],
        sections: [{ heading: "  ", content: [] }],
      }),
    ).toThrow();
    expect(() =>
      parsePage("privacyPolicy", {
        title: "Privacy",
        intro: [{ type: "script", text: "x" }],
        sections: [{ heading: "One", content: [] }],
      }),
    ).toThrow();
  });
});

describe("guide pages", () => {
  const section = {
    id: "visas",
    label: "Visas",
    eyebrow: "Before you fly",
    title: "Visas and entry",
    paragraphs: ["Most travellers need a visa."],
  };

  it("accepts the website's original guides unchanged", () => {
    expect(parsePage("travelGuide", travelGuide)).toEqual(travelGuide);
    expect(parsePage("aboutEthiopia", aboutEthiopia)).toEqual(aboutEthiopia);
  });

  it("drops blank optional fields", () => {
    expect(
      parsePage("travelGuide", [{ ...section, image: "", imageAlt: " ", facts: [], links: [] }]),
    ).toEqual([section]);
  });

  it("requires unique ids and safe links", () => {
    expect(() => parsePage("travelGuide", [section, section])).toThrow();
    expect(() =>
      parsePage("aboutEthiopia", [{ ...section, links: [{ label: "x", href: "javascript:alert(1)" }] }]),
    ).toThrow();
    expect(() => parsePage("aboutEthiopia", [{ ...section, image: "ftp://x" }])).toThrow();
  });
});
