import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { imageUrlSchema } from "../site-settings/site-settings.service.js";

// Content pages the admin can rewrite. The frontend owns each page's original
// text and shows it while no row exists, so a page only needs a row once the
// admin has saved a change. "Reset to original" deletes the row.
const legalPages = ["termsAndConditions", "privacyPolicy"] as const;
const guidePages = ["travelGuide", "aboutEthiopia"] as const;

export const pageKeys = [...legalPages, ...guidePages] as const;
export type PageKey = (typeof pageKeys)[number];
export const pageKeySchema = z.enum(pageKeys);

const PAGE_PREFIX = "page:";

const line = (max: number) => z.string().trim().min(1, "Text cannot be empty").max(max);
const lines = (max: number) => z.array(line(max)).min(1, "Add at least one line").max(200);

const legalBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("paragraph"), lines: lines(5000) }).strict(),
  z.object({ type: z.literal("list"), items: lines(2000) }).strict(),
  z
    .object({
      type: z.literal("table"),
      head: lines(200),
      rows: z.array(z.array(z.string().trim().max(1000)).min(1)).min(1).max(100),
    })
    .strict(),
  z.object({ type: z.literal("note"), label: line(200), text: line(5000) }).strict(),
  z.object({ type: z.literal("subheading"), text: line(300) }).strict(),
]);

export const legalDocumentSchema = z
  .object({
    title: line(200),
    intro: z.array(legalBlockSchema).max(100),
    sections: z
      .array(
        z
          .object({
            heading: line(300),
            content: z.array(legalBlockSchema).max(200),
          })
          .strict(),
      )
      .min(1, "Add at least one section")
      .max(100),
  })
  .strict();

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : undefined));

const guideSectionSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Section ids use lowercase letters, numbers and dashes")
      .max(80),
    label: line(60),
    eyebrow: line(120),
    title: line(300),
    paragraphs: lines(5000),
    facts: z
      .array(z.object({ label: line(120), value: line(500) }).strict())
      .max(40)
      .optional()
      .transform((value) => (value?.length ? value : undefined)),
    links: z
      .array(
        z
          .object({
            label: line(120),
            href: z
              .string()
              .trim()
              .max(500)
              .refine(
                (value) => value.startsWith("/") || /^https?:\/\/\S+$/i.test(value),
                "Links must start with / or https://",
              ),
          })
          .strict(),
      )
      .max(20)
      .optional()
      .transform((value) => (value?.length ? value : undefined)),
    image: z
      .union([z.literal(""), imageUrlSchema])
      .optional()
      .transform((value) => (value ? value : undefined)),
    imageAlt: optionalText(300),
  })
  .strict();

export const guidePageSchema = z
  .array(guideSectionSchema)
  .min(1, "Add at least one section")
  .max(40)
  .refine(
    (sections) => new Set(sections.map((s) => s.id)).size === sections.length,
    "Each section needs a different id",
  );

function schemaFor(key: PageKey) {
  return (legalPages as readonly string[]).includes(key) ? legalDocumentSchema : guidePageSchema;
}

/** Validate and tidy a page before it is stored. Throws a ZodError when invalid. */
export function parsePage(key: PageKey, input: unknown) {
  return schemaFor(key).parse(input);
}

export async function getPage(key: PageKey): Promise<unknown | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key: PAGE_PREFIX + key } });
  if (!row) return null;
  // A row written by an older version must not break the page: fall back.
  const parsed = schemaFor(key).safeParse(row.value);
  return parsed.success ? parsed.data : null;
}

export async function getPages(): Promise<Record<PageKey, unknown | null>> {
  const rows = await prisma.siteSetting.findMany({
    where: { key: { startsWith: PAGE_PREFIX } },
  });
  const pages = Object.fromEntries(pageKeys.map((key) => [key, null])) as Record<
    PageKey,
    unknown | null
  >;
  for (const row of rows) {
    const key = pageKeySchema.safeParse(row.key.slice(PAGE_PREFIX.length));
    if (!key.success) continue;
    const parsed = schemaFor(key.data).safeParse(row.value);
    if (parsed.success) pages[key.data] = parsed.data;
  }
  return pages;
}

export async function setPage(key: PageKey, value: unknown) {
  const json = value as Prisma.InputJsonValue;
  await prisma.siteSetting.upsert({
    where: { key: PAGE_PREFIX + key },
    create: { key: PAGE_PREFIX + key, value: json },
    update: { value: json },
  });
}

export async function clearPage(key: PageKey) {
  await prisma.siteSetting.deleteMany({ where: { key: PAGE_PREFIX + key } });
}
