import { describe, expect, it } from "vitest";
import { parsePage } from "../../src/modules/pages/pages.service.js";
import { termsAndConditions } from "../../../frontend/src/features/legal/data/terms-and-conditions.js";
import { privacyPolicy } from "../../../frontend/src/features/legal/data/privacy-policy.js";
import { travelGuide } from "../../../frontend/src/features/travel-guide/data/travel-guide.js";
import { aboutEthiopia } from "../../../frontend/src/features/about-ethiopia/data/about-ethiopia.js";
import { whyUs } from "../../../frontend/src/features/about/data/company.js";
import { experiences } from "../../../frontend/src/features/home/data/experiences.js";
import { companyValues, places, travelOfferings } from "../../../frontend/src/features/about/data/about-lists.js";
import { faqItems } from "../../../frontend/src/features/contact/data/faq.js";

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

describe("list pages", () => {
  const originals = {
    homeWhyUs: whyUs,
    homeExperiences: experiences,
    aboutOfferings: travelOfferings,
    aboutValues: companyValues,
    aboutPlaces: places,
    contactFaq: faqItems,
  } as const;

  it("accepts the website's original lists unchanged", () => {
    for (const [key, list] of Object.entries(originals)) {
      expect(parsePage(key as keyof typeof originals, list), key).toEqual(list);
    }
  });

  it("keeps fixed lists complete", () => {
    expect(() => parsePage("homeWhyUs", whyUs.slice(1))).toThrow();
    expect(() => parsePage("homeWhyUs", [...whyUs.slice(1), whyUs[1]])).toThrow();
    expect(() => parsePage("aboutOfferings", travelOfferings.slice(1))).toThrow();
  });

  it("checks links and drops blank optional fields", () => {
    const item = { question: "Q?", answer: "A.", linkLabel: "", linkHref: "" };
    expect(parsePage("contactFaq", [item])).toEqual([{ question: "Q?", answer: "A." }]);
    expect(() => parsePage("contactFaq", [{ ...item, linkLabel: "Read" }])).toThrow();
    expect(() =>
      parsePage("contactFaq", [{ ...item, linkLabel: "Bad", linkHref: "javascript:alert(1)" }]),
    ).toThrow();
    expect(() =>
      parsePage("homeExperiences", [{ ...experiences[0], href: "javascript:alert(1)" }]),
    ).toThrow();
    expect(() => parsePage("aboutPlaces", [{ name: " " }])).toThrow();
  });
});
