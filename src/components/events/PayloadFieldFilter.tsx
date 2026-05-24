import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { get } from "@/api/client";
import type { SettingsDto } from "@/pages/Settings";

/**
 * Payload-field search form (Phase D — backed by /api/v1/events/by-field). Schema dropdown +
 * per-schema field list are dynamic, sourced from /api/v1/settings.indexableSchemas which the cli
 * computes off the shared `com.carvetrace.sdk.aiact.AiActIndexableFields` catalog. Adding a new
 * indexable field on the backend side auto-propagates here at next settings refetch.
 */

export interface FieldQuery {
  schemaHex: string;
  field: string;
  value: string;
}

interface IndexableField {
  name: string;
  choices: string[];
}

interface IndexableSchema {
  hashHex: string;
  label: string;
  fields: IndexableField[];
}

interface Props {
  onSearch: (query: FieldQuery | null) => void;
  active: FieldQuery | null;
}

export default function PayloadFieldFilter({ onSearch, active }: Props) {
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => get<SettingsDto>("/settings"),
    staleTime: 60_000,
  });
  const schemas: IndexableSchema[] = settings.data?.indexableSchemas ?? [];

  const [open, setOpen] = useState(!!active);
  const [schemaHex, setSchemaHex] = useState(active?.schemaHex ?? "");
  const [field, setField] = useState(active?.field ?? "");
  const [value, setValue] = useState(active?.value ?? "");

  // When the catalog loads (or changes), pin defaults to the first schema/field unless the
  // operator already picked an active query.
  useEffect(() => {
    if (schemas.length === 0) return;
    if (!schemaHex) setSchemaHex(schemas[0].hashHex);
    if (!field && schemas[0].fields.length > 0) setField(schemas[0].fields[0].name);
  }, [schemas, schemaHex, field]);

  const schema = schemas.find((s) => s.hashHex === schemaHex) ?? schemas[0];
  const fieldDef = schema?.fields.find((f) => f.name === field) ?? schema?.fields[0];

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

  if (schemas.length === 0) {
    return (
      <div className="rounded-md border border-edge-subtle bg-surface-muted p-3 text-caption text-ink-secondary">
        {settings.isLoading
          ? "Loading payload-field catalog…"
          : "No indexable schemas advertised by the backend ; the form is unavailable."}
      </div>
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
              const next = schemas.find((s) => s.hashHex === e.target.value) ?? schemas[0];
              setSchemaHex(next.hashHex);
              setField(next.fields[0]?.name ?? "");
            }}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {schemas.map((s) => (
              <option key={s.hashHex} value={s.hashHex}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {schema && (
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
        )}
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Value
          {fieldDef && fieldDef.choices.length > 0 ? (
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
        Lookup hits the payload-field side-index. Empty results may mean the chain has no events of
        this schema/field/value, or that the index has not been backfilled yet for older events.
      </p>
    </div>
  );
}
