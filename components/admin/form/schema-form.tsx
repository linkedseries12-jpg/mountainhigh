"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import type { Field, FieldSpec, GroupSpec, Option } from "@/lib/admin/form/spec";
import { pathKey, type MediaOption, type SaveResult } from "@/lib/admin/form/types";
import { emptyRichText } from "@/lib/rich-text/schema";
import { cn } from "@/lib/utils";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { Switch } from "@/components/admin/ui/switch";
import { Textarea } from "@/components/admin/ui/textarea";
import { ImageField } from "./image-field";
import { RichTextField } from "./rich-text-field";
import { useUnsavedGuard } from "./unsaved-guard";

// Renders a form from a FieldSpec (lib/admin/form/spec.ts) and saves it with a
// server action. The server checks everything again with the same Zod schema;
// its field errors come back keyed by path and show under each field.

type Path = (string | number)[];
type Value = Record<string, unknown>;

type Ctx = {
  get: (path: Path) => unknown;
  set: (path: Path, value: unknown) => void;
  errors: Record<string, string>;
  options: Record<string, Option[]>;
  media: MediaOption[];
  /** Adds a fresh upload, or changes an image (its description), for every field in the form. */
  putMedia: (item: MediaOption) => void;
};

const FormCtx = createContext<Ctx | null>(null);

function useForm() {
  const ctx = useContext(FormCtx);
  if (!ctx) throw new Error("Field outside SchemaForm");
  return ctx;
}

/** The media library, for the image picker. */
export function useFormMedia() {
  return useForm().media;
}

/** The media library plus a way to add uploads and save descriptions into it. */
export function useFormMediaLibrary() {
  const { media, putMedia } = useForm();
  return { media, putMedia };
}

function getIn(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), obj);
}

function setIn(obj: unknown, path: Path, value: unknown): unknown {
  if (!path.length) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = obj.slice();
    copy[head as number] = setIn(copy[head as number], rest, value);
    return copy;
  }
  const base = (obj ?? {}) as Record<string, unknown>;
  return { ...base, [head]: setIn(base[head as string], rest, value) };
}

const fieldId = (path: Path) => `f-${pathKey(path).replace(/[^\w-]/g, "-")}`;

/** A blank value for a new list item. */
function emptyValue(spec: FieldSpec): unknown {
  switch (spec.kind) {
    case "text":
    case "datetime":
      return "";
    case "number":
    case "image":
      return null;
    case "boolean":
      return false;
    case "enum":
      return spec.nullable ? null : spec.options[0]?.value;
    case "richtext":
      return emptyRichText;
    case "select":
      return spec.multiple ? [] : null;
    case "months":
    case "stringList":
    case "list":
      return [];
    case "group":
      return Object.fromEntries([
        ...(spec.toggle ? [["visible", true]] : []),
        ...spec.fields.map((f) => [f.key, emptyValue(f.spec)]),
      ]);
  }
}

type Props = {
  spec: GroupSpec;
  initial: Value;
  action: (value: unknown) => Promise<SaveResult>;
  options?: Record<string, Option[]>;
  media: MediaOption[];
  /** A new item has nothing saved yet, so it can be saved straight away. */
  isNew?: boolean;
  submitLabel?: string;
};

export function SchemaForm({ spec, initial, action, options = {}, media, isNew = false, submitLabel }: Props) {
  const router = useRouter();
  const [value, setValue] = useState<Value>(initial);
  const [library, setLibrary] = useState(media);
  const putMedia = useCallback((item: MediaOption) => {
    setLibrary((prev) => (prev.some((m) => m.id === item.id) ? prev.map((m) => (m.id === item.id ? item : m)) : [item, ...prev]));
  }, []);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const dirty = isNew || JSON.stringify(value) !== baseline;
  const formRef = useRef<HTMLFormElement>(null);

  useUnsavedGuard(dirty && !pending);

  const set = useCallback((path: Path, v: unknown) => {
    setValue((prev) => setIn(prev, path, v) as Value);
    setErrors((prev) => {
      const key = pathKey(path);
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const ctx = useMemo<Ctx>(
    () => ({ get: (path) => getIn(value, path), set, errors, options, media: library, putMedia }),
    [value, set, errors, options, library, putMedia]
  );

  const save = () => {
    if (pending || !dirty) return;
    startTransition(async () => {
      let result: SaveResult;
      try {
        result = await action(value);
      } catch {
        toast.error("Couldn't save. Check your connection and try again.");
        return;
      }
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.message);
        // Bring the first problem into view once the errors have rendered.
        requestAnimationFrame(() => {
          const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
          first?.focus({ preventScroll: true });
          first?.scrollIntoView({ block: "center", behavior: "smooth" });
        });
        return;
      }
      const saved = (result.value as Value | undefined) ?? value;
      setValue(saved);
      setBaseline(JSON.stringify(saved));
      setErrors({});
      toast.success(result.message);
      if (result.redirect) router.push(result.redirect);
      else router.refresh();
    });
  };

  // Ctrl/Cmd+S saves.
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const errorCount = Object.keys(errors).length;

  return (
    <FormCtx.Provider value={ctx}>
      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="grid gap-6 pb-24"
      >
        <TopLevel spec={spec} />

        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
          <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-4">
            <p className="mr-auto text-sm text-muted-foreground" role="status" aria-live="polite">
              {pending
                ? "Saving…"
                : errorCount
                  ? `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} attention`
                  : isNew
                    ? "Not saved yet"
                    : dirty
                      ? "Unsaved changes"
                      : "All changes saved"}
            </p>
            {!isNew && dirty && !pending && (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="h-10"
                onClick={() => {
                  setValue(JSON.parse(baseline));
                  setErrors({});
                }}
              >
                Discard
              </Button>
            )}
            <Button type="submit" size="lg" className="h-10 min-w-24" disabled={!dirty || pending}>
              {pending ? "Saving…" : (submitLabel ?? "Save")}
            </Button>
          </div>
        </div>
      </form>
    </FormCtx.Provider>
  );
}

/** Top-level groups become cards; runs of loose fields share one card. */
function TopLevel({ spec }: { spec: GroupSpec }) {
  const chunks: (Field | Field[])[] = [];
  for (const f of spec.fields) {
    const last = chunks.at(-1);
    if (f.spec.kind === "group") chunks.push(f);
    else if (Array.isArray(last)) last.push(f);
    else chunks.push([f]);
  }
  return (
    <>
      {chunks.map((chunk) =>
        Array.isArray(chunk) ? (
          <Card key={chunk[0].key}>
            <CardContent className="grid gap-5">
              {chunk.map((f) => (
                <FieldRow key={f.key} field={f} path={[f.key]} />
              ))}
            </CardContent>
          </Card>
        ) : (
          <SectionCard key={chunk.key} field={chunk} path={[chunk.key]} />
        )
      )}
    </>
  );
}

function SectionCard({ field, path }: { field: Field; path: Path }) {
  const { get, set } = useForm();
  const spec = field.spec as GroupSpec;
  const visible = spec.toggle ? get([...path, "visible"]) !== false : true;
  const switchId = `${fieldId(path)}-visible`;
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center gap-x-4 gap-y-2">
        <CardTitle className="mr-auto text-base">
          <h2>{field.label}</h2>
        </CardTitle>
        {spec.toggle && (
          <div className="flex items-center gap-2">
            <Switch id={switchId} checked={visible} onCheckedChange={(on) => set([...path, "visible"], on)} />
            <Label htmlFor={switchId} className="text-sm font-normal text-muted-foreground">
              {visible ? "Shown on the page" : "Hidden from the page"}
            </Label>
          </div>
        )}
      </CardHeader>
      <CardContent className={cn("grid gap-5", !visible && "opacity-60")}>
        {field.help && <p className="-mt-2 text-sm text-muted-foreground">{field.help}</p>}
        {spec.fields.map((f) => (
          <FieldRow key={f.key} field={f} path={[...path, f.key]} />
        ))}
      </CardContent>
    </Card>
  );
}

function FieldRow({ field, path }: { field: Field; path: Path }) {
  const { errors } = useForm();
  const id = fieldId(path);
  const error = errors[pathKey(path)];
  const helpId = field.help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const { spec } = field;

  if (spec.kind === "group") {
    return (
      <fieldset className="grid gap-4 rounded-lg border p-4">
        <legend className="px-1 text-sm font-medium">{field.label}</legend>
        {field.help && <p className="text-sm text-muted-foreground">{field.help}</p>}
        {spec.toggle && <VisibleSwitch path={path} />}
        {spec.fields.map((f) => (
          <FieldRow key={f.key} field={f} path={[...path, f.key]} />
        ))}
      </fieldset>
    );
  }

  if (spec.kind === "boolean") {
    return (
      <div className="grid gap-1">
        <BooleanInput id={id} path={path} label={field.label} describedBy={describedBy} />
        {field.help && (
          <p id={helpId} className="text-sm text-muted-foreground">
            {field.help}
          </p>
        )}
        {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      </div>
    );
  }

  const isGroupLike =
    spec.kind === "list" ||
    spec.kind === "stringList" ||
    spec.kind === "months" ||
    spec.kind === "image" ||
    (spec.kind === "select" && spec.multiple);
  const required = spec.kind === "text" && spec.required;

  return (
    <div
      className="grid gap-2"
      role={isGroupLike ? "group" : undefined}
      aria-labelledby={isGroupLike ? `${id}-label` : undefined}
    >
      <Label htmlFor={isGroupLike ? undefined : id} id={`${id}-label`}>
        {field.label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {field.help && (
        <p id={helpId} className="-mt-1 text-sm text-muted-foreground">
          {field.help}
        </p>
      )}
      <Control spec={spec} path={path} id={id} label={field.label} describedBy={describedBy} invalid={!!error} />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="text-sm font-medium text-destructive">
      {children}
    </p>
  );
}

function VisibleSwitch({ path }: { path: Path }) {
  const { get, set } = useForm();
  const id = `${fieldId(path)}-visible`;
  const on = get([...path, "visible"]) !== false;
  return (
    <div className="flex items-center gap-2">
      <Switch id={id} checked={on} onCheckedChange={(v) => set([...path, "visible"], v)} />
      <Label htmlFor={id} className="font-normal">
        Show on the page
      </Label>
    </div>
  );
}

function BooleanInput({ id, path, label, describedBy }: { id: string; path: Path; label: string; describedBy?: string }) {
  const { get, set } = useForm();
  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={get(path) === true} onCheckedChange={(v) => set(path, v)} aria-describedby={describedBy} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
}

type ControlProps = { spec: FieldSpec; path: Path; id: string; label: string; describedBy?: string; invalid: boolean };

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";

function Control({ spec, path, id, label, describedBy, invalid }: ControlProps) {
  const { get, set, options } = useForm();
  const raw = get(path);
  const a11y = { id, "aria-describedby": describedBy, "aria-invalid": invalid || undefined };

  switch (spec.kind) {
    case "text": {
      const v = typeof raw === "string" ? raw : "";
      const counter =
        spec.max && v.length > spec.max * 0.8 ? (
          <p className={cn("text-xs", v.length > spec.max ? "text-destructive" : "text-muted-foreground")}>
            {v.length} / {spec.max}
          </p>
        ) : null;
      if (spec.multiline) {
        return (
          <>
            <Textarea
              {...a11y}
              value={v}
              rows={spec.paragraphs ? 6 : 3}
              onChange={(e) => set(path, e.target.value)}
              className="min-h-0"
            />
            {spec.paragraphs && <p className="text-xs text-muted-foreground">Leave a blank line between paragraphs.</p>}
            {counter}
          </>
        );
      }
      return (
        <>
          <Input
            {...a11y}
            type={spec.inputType}
            inputMode={spec.inputType === "tel" ? "tel" : undefined}
            value={v}
            onChange={(e) => set(path, e.target.value)}
          />
          {counter}
        </>
      );
    }
    case "number": {
      const v = typeof raw === "number" ? String(raw) : "";
      return (
        <Input
          {...a11y}
          type="number"
          inputMode={spec.step === 1 ? "numeric" : "decimal"}
          min={spec.min}
          max={spec.max}
          step={spec.step}
          value={v}
          className="max-w-48"
          onChange={(e) => {
            const s = e.target.value;
            set(path, s === "" ? (spec.nullable ? null : 0) : Number(s));
          }}
        />
      );
    }
    case "enum":
      return (
        <select
          {...a11y}
          className={cn(selectClass, "max-w-sm")}
          value={typeof raw === "string" ? raw : ""}
          onChange={(e) => set(path, e.target.value === "" ? null : e.target.value)}
        >
          {spec.nullable && <option value="">Not set</option>}
          {spec.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    case "select": {
      const opts = options[spec.source] ?? [];
      if (!spec.multiple) {
        return (
          <select
            {...a11y}
            className={cn(selectClass, "max-w-sm")}
            value={typeof raw === "string" ? raw : ""}
            onChange={(e) => set(path, e.target.value || null)}
          >
            <option value="">None</option>
            {opts.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      }
      return <MultiSelect path={path} id={id} label={label} options={opts} max={spec.max} />;
    }
    case "months":
      return <MonthsInput path={path} />;
    case "image":
      return <ImageField id={id} label={label} value={typeof raw === "string" ? raw : null} onChange={(v) => set(path, v)} />;
    case "richtext":
      return <RichTextField {...a11y} label={label} images={spec.images} value={raw} onChange={(v) => set(path, v)} />;
    case "datetime":
      return <DateTimeInput a11y={a11y} value={typeof raw === "string" ? raw : ""} onChange={(v) => set(path, v)} />;
    case "stringList":
      return <StringList path={path} id={id} label={label} max={spec.max} />;
    case "list":
      return <ListInput spec={spec} path={path} />;
    default:
      return null;
  }
}

function MoveButtons({
  index,
  count,
  onMove,
  onRemove,
  name,
}: {
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
  name: string;
}) {
  return (
    <div className="flex shrink-0 items-center">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        aria-label={`Move ${name} up`}
      >
        <ArrowUp aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
        aria-label={`Move ${name} down`}
      >
        <ArrowDown aria-hidden />
      </Button>
      <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label={`Remove ${name}`}>
        <Trash2 aria-hidden />
      </Button>
    </div>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  const copy = list.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function StringList({ path, id, label, max }: { path: Path; id: string; label: string; max?: number }) {
  const { get, set, errors } = useForm();
  const items = (get(path) as string[] | undefined) ?? [];
  const full = max !== undefined && items.length >= max;
  return (
    <div className="grid gap-2">
      {items.map((item, i) => {
        const err = errors[pathKey([...path, i])];
        return (
          <div key={i} className="grid gap-1">
            <div className="flex items-center gap-1">
              <Input
                id={`${id}-${i}`}
                aria-label={`${label}, item ${i + 1}`}
                aria-invalid={err ? true : undefined}
                value={item}
                onChange={(e) => set([...path, i], e.target.value)}
              />
              <MoveButtons
                index={i}
                count={items.length}
                name={`item ${i + 1}`}
                onMove={(from, to) => set(path, move(items, from, to))}
                onRemove={() => set(path, items.filter((_, j) => j !== i))}
              />
            </div>
            {err && <p className="text-sm font-medium text-destructive">{err}</p>}
          </div>
        );
      })}
      <div>
        <Button type="button" variant="outline" size="lg" className="h-9" disabled={full} onClick={() => set(path, [...items, ""])}>
          <Plus data-icon="inline-start" aria-hidden />
          Add
        </Button>
        {full && <span className="ml-3 text-xs text-muted-foreground">Up to {max}.</span>}
      </div>
    </div>
  );
}

function MultiSelect({ path, id, label, options, max }: { path: Path; id: string; label: string; options: Option[]; max?: number }) {
  const { get, set } = useForm();
  const chosen = (get(path) as string[] | undefined) ?? [];
  const byValue = new Map(options.map((o) => [o.value, o.label]));
  const remaining = options.filter((o) => !chosen.includes(o.value));
  const full = max !== undefined && chosen.length >= max;
  return (
    <div className="grid gap-2">
      {chosen.length > 0 && (
        <ol className="grid gap-1">
          {chosen.map((v, i) => (
            <li key={v} className="flex items-center gap-2 rounded-md border py-1 pr-1 pl-3">
              <span className="w-5 text-sm text-muted-foreground tabular-nums">{i + 1}.</span>
              <span className="mr-auto text-sm">{byValue.get(v) ?? "Deleted item"}</span>
              <MoveButtons
                index={i}
                count={chosen.length}
                name={byValue.get(v) ?? "item"}
                onMove={(from, to) => set(path, move(chosen, from, to))}
                onRemove={() => set(path, chosen.filter((x) => x !== v))}
              />
            </li>
          ))}
        </ol>
      )}
      {!full && remaining.length > 0 && (
        <select
          id={id}
          aria-label={`Add to ${label}`}
          className={cn(selectClass, "max-w-sm")}
          value=""
          onChange={(e) => e.target.value && set(path, [...chosen, e.target.value])}
        >
          <option value="">Add…</option>
          {remaining.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
      {chosen.length === 0 && remaining.length === 0 && (
        <p className="text-sm text-muted-foreground">Nothing to choose from yet.</p>
      )}
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function MonthsInput({ path }: { path: Path }) {
  const { get, set } = useForm();
  const chosen = (get(path) as number[] | undefined) ?? [];
  return (
    <div className="flex flex-wrap gap-1.5">
      {MONTHS.map((m, i) => {
        const n = i + 1;
        const on = chosen.includes(n);
        return (
          <Button
            key={m}
            type="button"
            variant={on ? "default" : "outline"}
            size="lg"
            className="h-9 w-14"
            aria-pressed={on}
            aria-label={MONTH_NAMES[i]}
            onClick={() => set(path, on ? chosen.filter((x) => x !== n) : [...chosen, n].sort((a, b) => a - b))}
          >
            {m}
          </Button>
        );
      })}
    </div>
  );
}

/** The first bit of text in a list item, so folded items can be told apart. */
function preview(spec: FieldSpec, value: unknown): string {
  if (spec.kind !== "group" || !value) return "";
  for (const f of spec.fields) {
    const v = (value as Value)[f.key];
    if (f.spec.kind === "text" && typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

function ListInput({ spec, path }: { spec: Extract<FieldSpec, { kind: "list" }>; path: Path }) {
  const { get, set, errors } = useForm();
  const items = (get(path) as unknown[] | undefined) ?? [];
  const full = spec.max !== undefined && items.length >= spec.max;
  // Long lists start folded; new items open.
  const [open, setOpen] = useState<Set<number>>(() => new Set(items.length <= 3 ? items.map((_, i) => i) : []));
  const prefix = `${pathKey(path)}.`;
  const hasError = (i: number) => Object.keys(errors).some((k) => k === `${prefix}${i}` || k.startsWith(`${prefix}${i}.`));

  const add = () => {
    const blank = emptyValue(spec.item) as Value;
    if (spec.item.kind === "group" && spec.item.fields.some((f) => f.key === "dayNumber")) blank.dayNumber = items.length + 1;
    set(path, [...items, blank]);
    setOpen((s) => new Set(s).add(items.length));
  };

  // Moves are always to a neighbour, so the open flags swap.
  const reorder = (from: number, to: number) => {
    set(path, move(items, from, to));
    setOpen((s) => {
      const next = new Set<number>();
      for (const i of s) next.add(i === from ? to : i === to ? from : i);
      return next;
    });
  };

  const remove = (i: number) => {
    set(
      path,
      items.filter((_, j) => j !== i)
    );
    setOpen((s) => new Set([...s].filter((j) => j !== i).map((j) => (j > i ? j - 1 : j))));
  };

  return (
    <div className="grid gap-2">
      {items.map((item, i) => {
        const isOpen = open.has(i) || hasError(i);
        const name = `${spec.itemLabel} ${i + 1}`;
        const summary = preview(spec.item, item);
        return (
          <div key={i} className={cn("rounded-lg border", hasError(i) && "border-destructive")}>
            <div className="flex items-center gap-1 py-1 pr-1 pl-2">
              <button
                type="button"
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1.5 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpen((s) => {
                    const next = new Set(s);
                    if (next.has(i)) next.delete(i);
                    else next.add(i);
                    return next;
                  })
                }
              >
                <ChevronDown className={cn("size-4 shrink-0 transition-transform", !isOpen && "-rotate-90")} aria-hidden />
                <span className="font-medium whitespace-nowrap">{name}</span>
                {summary && <span className="truncate text-muted-foreground">· {summary}</span>}
              </button>
              <MoveButtons index={i} count={items.length} name={name} onMove={reorder} onRemove={() => remove(i)} />
            </div>
            {isOpen && (
              <div className="grid gap-4 border-t p-4">
                {spec.item.kind === "group" ? (
                  spec.item.fields.map((f) => <FieldRow key={f.key} field={f} path={[...path, i, f.key]} />)
                ) : (
                  <FieldRow field={{ key: String(i), label: name, spec: spec.item }} path={[...path, i]} />
                )}
              </div>
            )}
          </div>
        );
      })}
      <div>
        <Button type="button" variant="outline" size="lg" className="h-9" disabled={full} onClick={add}>
          <Plus data-icon="inline-start" aria-hidden />
          Add {spec.itemLabel.toLowerCase()}
        </Button>
        {full && <span className="ml-3 text-xs text-muted-foreground">Up to {spec.max}.</span>}
      </div>
    </div>
  );
}

const noSubscribe = () => () => {};

/**
 * A date and time in the owner's own time zone, stored as an ISO string. It
 * renders after hydration only, because the server doesn't know the
 * browser's time zone and the two would disagree.
 */
function DateTimeInput({
  a11y,
  value,
  onChange,
}: {
  a11y: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean };
  value: string;
  onChange: (iso: string) => void;
}) {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  const local = inBrowser && value ? toLocalInput(value) : "";
  const zone = inBrowser ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        {...a11y}
        type="datetime-local"
        className="w-auto"
        disabled={!inBrowser}
        value={local}
        onChange={(e) => {
          const next = e.target.value;
          const at = next ? new Date(next) : null;
          onChange(at && !Number.isNaN(at.getTime()) ? at.toISOString() : "");
        }}
      />
      {value && (
        <Button type="button" variant="ghost" size="lg" className="h-9" onClick={() => onChange("")}>
          Clear
        </Button>
      )}
      {zone && <span className="text-xs text-muted-foreground">Your time zone: {zone.replace(/_/g, " ")}</span>}
    </div>
  );
}

/** "2026-12-05T04:30:00.000Z" → "2026-12-05T10:00" in the browser's time zone. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
