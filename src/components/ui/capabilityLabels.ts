/*
 * CARVETRACE.UI.LAW_INDEPENDENCE Phase 0 (2026-06-04) — single source of truth for the
 * article-reference (wire value) → capability label (display string) mapping.
 *
 * The engine emits article references as wire strings (e.g. "12.1", "12.2a", "14"). The UI
 * NEVER displays those raw — every chip, table row, and section title looks up the capability
 * label via {@link capabilityLabelFor}. Internal proto/DTO/class names that contain "article"
 * stay untouched (chain-stable schemas + REST contract).
 *
 * D2 ruling : "12.2d" and "14" map to DISTINCT capability labels named by what differs in
 * the engine — "12.2d" is presence-of-oversight-with-binding (post-U1 chain-resolved), "14"
 * is the in-depth Article14Audit verdict (binding + rationale + override observation).
 */

const CAPABILITY_BY_ARTICLE: Readonly<Record<string, string>> = Object.freeze({
  "12.1": "Chain emission",
  "12.2a": "Operator-session integrity",
  "12.2b": "Reference-data provenance",
  "12.2c": "AI decision recorded",
  "12.2d": "Human-oversight recorded",
  "12.3": "Retention attestation",
  "12.4": "Biometric-match provenance",
  "14": "Human-oversight verified",
});

/**
 * Look up the capability label for an article reference. Unknown references render as the raw
 * wire value (faithful — never invent a label).
 */
export function capabilityLabelFor(articleReference: string | null | undefined): string {
  if (articleReference == null) return "";
  return CAPABILITY_BY_ARTICLE[articleReference] ?? articleReference;
}

/**
 * Ordered list of capability labels (matches the engine's ALL_ARTICLES order). Used by the
 * audit toggle UI to render capability chips with stable ordering.
 */
export const CAPABILITY_REFERENCES: readonly string[] = Object.freeze([
  "12.1",
  "12.2a",
  "12.2b",
  "12.2c",
  "12.2d",
  "12.3",
  "12.4",
  "14",
]);
