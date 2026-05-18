import { useState } from "react";
import { Copy, Check } from "lucide-react";
import clsx from "clsx";

interface Props {
  command: string;
  className?: string;
}

export default function CopyableCommand({ command, className }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard write can fail under permissions / non-secure contexts ;
      // swallow silently so the rest of the UI keeps working.
    }
  }

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs",
        "dark:bg-slate-800",
        className,
      )}
    >
      <code>{command}</code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy command to clipboard"}
        className="text-slate-500 transition-colors hover:text-accent dark:text-slate-400"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
      </button>
    </span>
  );
}
