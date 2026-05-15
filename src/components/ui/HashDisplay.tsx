import { Copy, Check } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

interface Props {
  value: string;
  truncate?: number;
  className?: string;
}

export default function HashDisplay({ value, truncate = 12, className }: Props) {
  const [copied, setCopied] = useState(false);
  const shown =
    value.length > truncate * 2
      ? `${value.slice(0, truncate)}…${value.slice(-truncate / 2)}`
      : value;
  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <span className={clsx("inline-flex items-center gap-1.5 font-mono text-xs", className)}>
      <span className="select-all" title={value}>
        {shown}
      </span>
      <button
        onClick={copy}
        type="button"
        className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
        aria-label="copy hash"
      >
        {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
      </button>
    </span>
  );
}
