import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  eventHash: string;
  parentHash?: string;
  nextHash?: string | null;
  producerKeyFingerprint?: string;
  signature?: string;
  preAnchorUtc?: string | null;
  preAnchorHlc?: number | null;
  postAnchorUtc?: string | null;
  postAnchorHlc?: number | null;
  signatureValid?: boolean | null;
  chainPositionValid?: boolean | null;
  /** Optional title — defaults to "Cryptographic proof". */
  title?: ReactNode;
}

/**
 * CARVETRACE.UI.PROD_GRADE_ESSENTIAL F1 — reusable crypto-proof panel.
 * Displays the cryptographic identity + chain context + temporal bounds for
 * a signed event or report. Used by EventDetail (F1) and ReportDetail (F2).
 */
export default function CryptoProofPanel(props: Props) {
  const allOk =
    props.chainPositionValid !== false && props.signatureValid !== false;

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          {allOk ? (
            <CheckCircle2 size={16} className="text-emerald-600" />
          ) : (
            <AlertCircle size={16} className="text-rose-600" />
          )}
          <span>{props.title ?? "Cryptographic proof"}</span>
        </div>
      }
    >
      <dl className="space-y-2 text-sm">
        <Row label="Event hash">
          <HashDisplay value={props.eventHash} truncate={20} />
        </Row>
        {props.parentHash && (
          <Row label="Parent hash">
            <HashDisplay value={props.parentHash} truncate={20} />
          </Row>
        )}
        {props.nextHash && (
          <Row label="Next hash">
            <HashDisplay value={props.nextHash} truncate={20} />
          </Row>
        )}
        {props.producerKeyFingerprint && (
          <Row label="Producer key fingerprint">
            <HashDisplay value={props.producerKeyFingerprint} truncate={16} />
          </Row>
        )}
        {props.signature && (
          <Row label="Signature (truncated)">
            <HashDisplay value={props.signature} truncate={16} />
          </Row>
        )}
        {props.chainPositionValid !== null && props.chainPositionValid !== undefined && (
          <Row label="Chain position">
            {props.chainPositionValid ? (
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-100">
                ✓ Valid
              </span>
            ) : (
              <span className="rounded bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-900 dark:text-rose-100">
                ✗ Broken
              </span>
            )}
          </Row>
        )}
        {props.signatureValid !== null && props.signatureValid !== undefined ? (
          <Row label="Signature">
            {props.signatureValid ? (
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900 dark:text-emerald-100">
                ✓ Verified
              </span>
            ) : (
              <span className="rounded bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700 dark:bg-rose-900 dark:text-rose-100">
                ✗ Invalid
              </span>
            )}
          </Row>
        ) : (
          <Row label="Signature">
            <span className="text-xs text-slate-500">
              Level 1 verification — pass <code>--public-key</code> to the CLI verifier for full check
            </span>
          </Row>
        )}
      </dl>

      {(props.preAnchorUtc || props.postAnchorUtc) && (
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Clock size={12} />
            Temporal anchoring (RFC 3161 TSA)
          </h4>
          <dl className="space-y-1 text-sm">
            {props.preAnchorUtc && (
              <Row label="Existed after">
                <span className="font-mono text-xs">{props.preAnchorUtc}</span>
              </Row>
            )}
            {props.postAnchorUtc && (
              <Row label="Existed before">
                <span className="font-mono text-xs">{props.postAnchorUtc}</span>
              </Row>
            )}
          </dl>
          {props.preAnchorUtc && props.postAnchorUtc && (
            <p className="mt-2 text-xs text-slate-500">
              This event existed between <code>{props.preAnchorUtc}</code> and{" "}
              <code>{props.postAnchorUtc}</code> per RFC 3161 timestamps.
            </p>
          )}
          {!props.preAnchorUtc && !props.postAnchorUtc && (
            <p className="text-xs text-slate-500">
              No TSA anchor bounds available (no anchor events surround this position in the chain).
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <dt className="min-w-[180px] text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
