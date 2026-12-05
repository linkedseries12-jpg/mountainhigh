import { z } from "zod";
import { articleSchema, richTextSchema } from "@/lib/rich-text/schema";

// Admin forms are drawn from the same Zod schemas that check the data on save.
// buildSpec() walks a schema once, on the server, and turns it into a plain
// description of the fields (FieldSpec) that a client component can render.
// Labels come from the field names, or from `.meta({ title, description })`
// on the schema; `.meta({ widget })` picks a special input.

export type Option = { value: string; label: string };

export type FieldSpec =
  | {
      kind: "text";
      max?: number;
      required: boolean;
      multiline: boolean;
      /** Blank lines separate paragraphs on the site. */
      paragraphs: boolean;
      inputType: "text" | "email" | "url" | "tel";
    }
  | { kind: "number"; min?: number; max?: number; step: number; nullable: boolean }
  | { kind: "boolean" }
  | { kind: "enum"; options: Option[]; nullable: boolean }
  | { kind: "image" }
  /** `images`: the text may hold photos from the library (journal posts). */
  | { kind: "richtext"; images: boolean }
  /** A date and time, stored as an ISO string ("" when not set). */
  | { kind: "datetime" }
  /** Picks from a list the page supplies (destinations, treks...). */
  | { kind: "select"; source: string; multiple: boolean; max?: number }
  | { kind: "months" }
  | { kind: "stringList"; max?: number; itemMax?: number }
  | { kind: "list"; item: FieldSpec; max?: number; itemLabel: string }
  /** `toggle`: the group has a "Show on the page" switch (its `visible` field). */
  | { kind: "group"; fields: Field[]; toggle: boolean };

export type Field = { key: string; label: string; help?: string; spec: FieldSpec };

export type GroupSpec = Extract<FieldSpec, { kind: "group" }>;

type Meta = { title?: string; description?: string; widget?: string; source?: string; itemLabel?: string };

type AnySchema = z.core.$ZodType;

const def = (s: AnySchema) => s._zod.def as unknown as Record<string, unknown> & { type: string };

type Check = { check: string; maximum?: number; minimum?: number; value?: number; format?: string };

function checks(s: AnySchema): Check[] {
  const list = (def(s).checks as { _zod: { def: Check } }[] | undefined) ?? [];
  return list.map((c) => c._zod.def);
}

/** Strips default/optional/nullable wrappers, gathering their metadata (outer wins). */
function unwrap(schema: AnySchema) {
  let s = schema;
  let nullable = false;
  const meta: Meta = {};
  for (;;) {
    const m = z.globalRegistry.get(s) as Meta | undefined;
    if (m) for (const [k, v] of Object.entries(m)) if (!(k in meta)) (meta as Record<string, unknown>)[k] = v;
    const d = def(s);
    if (["default", "prefault", "optional", "readonly", "catch", "nonoptional"].includes(d.type)) {
      s = d.innerType as AnySchema;
    } else if (d.type === "nullable") {
      nullable = true;
      s = d.innerType as AnySchema;
    } else if (d.type === "pipe") {
      s = d.in as AnySchema;
    } else {
      return { s, nullable, meta };
    }
  }
}

const ACRONYMS: Record<string, string> = {
  cta: "CTA",
  seo: "SEO",
  og: "Sharing",
  url: "URL",
  faq: "FAQ",
  faqs: "FAQs",
  whatsapp: "WhatsApp",
  youtube: "YouTube",
};

// Template words the owner wouldn't use, with a hint where the field sits.
const KEY_LABELS: Record<string, { label: string; help?: string }> = {
  pill: { label: "Small label", help: "The short tag above the heading." },
  eyebrow: { label: "Small label", help: "The short line above the title." },
  accent: { label: "Highlighted words", help: "Follows the heading, in the accent style." },
  lede: { label: "Intro text" },
};

/** "ctaHoverLabel" → "CTA hover label"; "imageId" → "Image". */
export function humanize(key: string): string {
  if (KEY_LABELS[key]) return KEY_LABELS[key].label;
  const words = key
    .replace(/Id$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[\s_]+/)
    .filter(Boolean)
    .map((w) => ACRONYMS[w.toLowerCase()] ?? w.toLowerCase());
  const label = words.join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const IMAGE_KEY = /(image|Image|photo)Id$/;

function stringSpec(s: AnySchema, meta: Meta, key: string): FieldSpec {
  const cs = checks(s);
  const max = cs.find((c) => c.check === "max_length")?.maximum;
  const min = cs.find((c) => c.check === "min_length")?.minimum ?? 0;
  const format = def(s).format as string | undefined;
  const paragraphs = meta.widget === "paragraphs";
  return {
    kind: "text",
    max,
    required: min > 0,
    paragraphs,
    multiline: paragraphs || meta.widget === "multiline" || (max ?? 0) > 200,
    inputType:
      format === "email" ? "email" : format === "url" ? "url" : /^(phone|whatsapp)$/i.test(key) ? "tel" : "text",
  };
}

function walk(schema: AnySchema, key: string): { spec: FieldSpec; meta: Meta } | null {
  const { s, nullable, meta } = unwrap(schema);
  const d = def(s);

  if (s === articleSchema) return { spec: { kind: "richtext", images: true }, meta };
  if (s === richTextSchema || meta.widget === "richtext") return { spec: { kind: "richtext", images: false }, meta };
  if (meta.widget === "datetime") return { spec: { kind: "datetime" }, meta };
  if (meta.widget === "image" || (d.type === "string" && d.format === "uuid" && IMAGE_KEY.test(key))) {
    return { spec: { kind: "image" }, meta };
  }
  if (meta.widget === "months") return { spec: { kind: "months" }, meta };
  if (meta.widget === "select") {
    const multiple = d.type === "array";
    const max = multiple ? checks(s).find((c) => c.check === "max_length")?.maximum : undefined;
    return { spec: { kind: "select", source: meta.source ?? key, multiple, max }, meta };
  }

  switch (d.type) {
    case "string":
      return { spec: stringSpec(s, meta, key), meta };
    case "union": {
      // "" or an email/web address: one text box.
      const options = (d.options as AnySchema[]).map((o) => unwrap(o).s);
      const str = options.find((o) => def(o).type === "string");
      return str ? { spec: stringSpec(str, meta, key), meta } : null;
    }
    case "number": {
      const cs = checks(s);
      const int = cs.some((c) => c.check === "number_format" && /int/.test(c.format ?? ""));
      return {
        spec: {
          kind: "number",
          min: cs.find((c) => c.check === "greater_than")?.value,
          max: cs.find((c) => c.check === "less_than")?.value,
          step: int ? 1 : 0.1,
          nullable,
        },
        meta,
      };
    }
    case "boolean":
      return { spec: { kind: "boolean" }, meta };
    case "enum": {
      const values = Object.values(d.entries as Record<string, string>);
      return { spec: { kind: "enum", options: values.map((v) => ({ value: v, label: humanize(v) })), nullable }, meta };
    }
    case "array": {
      const max = checks(s).find((c) => c.check === "max_length")?.maximum;
      const element = unwrap(d.element as AnySchema);
      if (def(element.s).type === "string") {
        const itemMax = checks(element.s).find((c) => c.check === "max_length")?.maximum;
        return { spec: { kind: "stringList", max, itemMax }, meta };
      }
      const item = walk(d.element as AnySchema, key);
      if (!item) return null;
      const itemLabel = meta.itemLabel ?? (humanize(key).replace(/s$/, "") || "Item");
      return { spec: { kind: "list", item: item.spec, max, itemLabel }, meta };
    }
    case "object":
      return { spec: groupSpec(s), meta };
    default:
      return null;
  }
}

function groupSpec(s: AnySchema): GroupSpec {
  const shape = def(s).shape as Record<string, AnySchema>;
  const toggle = "visible" in shape && def(unwrap(shape.visible).s).type === "boolean";
  const fields: Field[] = [];
  for (const [key, child] of Object.entries(shape)) {
    if (toggle && key === "visible") continue;
    const walked = walk(child, key);
    if (!walked) continue;
    fields.push({
      key,
      label: walked.meta.title ?? humanize(key),
      help: walked.meta.description ?? KEY_LABELS[key]?.help,
      spec: walked.spec,
    });
  }
  return { kind: "group", fields, toggle };
}

/** The form description for an object schema. */
export function buildSpec(schema: z.ZodType): GroupSpec {
  const { s } = unwrap(schema);
  if (def(s).type !== "object") throw new Error("buildSpec needs an object schema");
  return groupSpec(s);
}

/** Every image the value refers to, with the field path it sits at ("hero.imageId"). */
export function imageRefs(
  spec: FieldSpec,
  value: unknown,
  path: (string | number)[] = [],
  out: { path: string; id: string }[] = []
): { path: string; id: string }[] {
  if (value == null) return out;
  switch (spec.kind) {
    case "image":
      if (typeof value === "string" && value) out.push({ path: path.join("."), id: value });
      break;
    case "richtext": {
      // Photos inside the text; any problem shows on the text field itself.
      const blocks = (value as { content?: unknown }).content;
      if (spec.images && Array.isArray(blocks)) {
        for (const b of blocks as { type?: unknown; attrs?: { mediaId?: unknown } }[]) {
          if (b?.type === "image" && typeof b.attrs?.mediaId === "string") {
            out.push({ path: path.join("."), id: b.attrs.mediaId });
          }
        }
      }
      break;
    }
    case "group":
      for (const f of spec.fields) imageRefs(f.spec, (value as Record<string, unknown>)[f.key], [...path, f.key], out);
      break;
    case "list":
      if (Array.isArray(value)) value.forEach((item, i) => imageRefs(spec.item, item, [...path, i], out));
      break;
  }
  return out;
}
