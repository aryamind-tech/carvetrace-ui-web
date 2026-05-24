import { useState } from "react";
import { Search, X } from "lucide-react";

/**
 * Phase D.1 — per-type payload-field search form. Backed by /api/v1/events/by-field on the
 * server, which scans the `idx:` side-index in the eventLog. Until Phase D.2 wires the write
 * hook, the index is empty and submitting always returns 0 results — the form validates the
 * plumbing.
 *
 * <h2>Schema hex constants</h2>
 *
 * These mirror {@code LifecycleSchemaHashes.AI_INFERENCE / HUMAN_OVERSIGHT} (Java side). Pinned
 * here for the dropdown ; if they ever change the test suite catches the drift via
 * EventQueryServiceTest. Field list intentionally excludes PII (reviewer_id, override_decision,
 * rationale) — see CliPayloadFieldExtractor.java for the rationale.
 */

export interface FieldQuery {
  schemaHex: string;
  field: string;
  value: string;
}

interface SchemaDef {
  label: string;
  hex: string;
  fields: { name: string; placeholder?: string; choices?: string[] }[];
}

const SCHEMAS: SchemaDef[] = [
  {
    label: "AI Inference",
    hex: "00902b99c6634bf573d1971923443d4699409b0e651f68459dd9eb974f09d494",
    fields: [
      { name: "model_id", placeholder: "facebook/bart-large-mnli" },
      { name: "decision", placeholder: "good fit" },
    ],
  },
  {
    label: "Human Oversight",
    hex: "c1b7abe5c79bd169d8ac747234d0b8dafc9bce9e266a89fd733b9f2d0914c531",
    fields: [
      {
        name: "action",
        choices: ["APPROVE", "OVERRIDE", "ESCALATE", "DEFER"],
      },
    ],
  },
];

interface Props {
  onSearch: (query: FieldQuery | null) => void;
  active: FieldQuery | null;
}

export default function PayloadFieldFilter({ onSearch, active }: Props) {
  const [open, setOpen] = useState(!!active);
  const [schemaHex, setSchemaHex] = useState(active?.schemaHex ?? SCHEMAS[0].hex);
  const [field, setField] = useState(active?.field ?? SCHEMAS[0].fields[0].name);
  const [value, setValue] = useState(active?.value ?? "");

  const schema = SCHEMAS.find((s) => s.hex === schemaHex) ?? SCHEMAS[0];
  const fieldDef = schema.fields.find((f) => f.name === field) ?? schema.fields[0];

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"
      >
        <Search size={12} aria-hidden />
        Search by payload field
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-md border border-edge-subtle bg-surface-muted p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-eyebrow font-semibold uppercase text-ink-tertiary">
          Search by payload field
        </p>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setValue("");
            onSearch(null);
          }}
          className="text-xs text-slate-500 hover:text-slate-700"
          aria-label="Close payload-field search"
        >
          <X size={14} aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Schema
          <select
            value={schemaHex}
            onChange={(e) => {
              const next = SCHEMAS.find((s) => s.hex === e.target.value) ?? SCHEMAS[0];
              setSchemaHex(next.hex);
              setField(next.fields[0].name);
            }}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {SCHEMAS.map((s) => (
              <option key={s.hex} value={s.hex}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Field
          <select
            value={field}
            onChange={(e) => setField(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {schema.fields.map((f) => (
              <option key={f.name} value={f.name}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Value
          {fieldDef.choices ? (
            <select
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">(select)</option>
              {fieldDef.choices.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={value}
              placeholder={fieldDef.placeholder}
              onChange={(e) => setValue(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          )}
        </label>
        <button
          type="button"
          onClick={() => {
            if (!value) return;
            onSearch({ schemaHex, field, value });
          }}
          disabled={!value}
          className="btn-primary inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <Search size={12} aria-hidden />
          Search
        </button>
      </div>
      <p className="text-caption text-ink-tertiary">
        Lookup hits the payload-field side-index. Empty results may mean the chain has no events
        of this schema/field/value, or that the index has not been backfilled yet (Phase D.2).
      </p>
    </div>
  );
}
