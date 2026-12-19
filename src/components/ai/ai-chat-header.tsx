import {
  Minus,
  Sparkles,
  Trash2
} from "lucide-react";

interface AIChatHeaderProps {
  onClose: () => void;
  onClear: () => void;
}

export default function AIChatHeader({
  onClose,
  onClear
}: AIChatHeaderProps) {
  return (
    <header className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#075e46] via-[#07634b] to-[#064b39] px-5 py-5 text-white">
      <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/5" />

      <div className="pointer-events-none absolute -bottom-12 right-16 h-28 w-28 rounded-full bg-white/5" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
            <Sparkles size={23} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <h2
              id="bechedaw-assistant-title"
              className="text-[16px] font-bold tracking-tight"
            >
              Bechedaw AI
            </h2>

            <p className="mt-0.5 text-xs text-emerald-100">
              Your shopping assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear conversation"
            title="Clear conversation"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <Trash2 size={17} />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize chat"
            title="Minimize chat"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <Minus size={21} />
          </button>
        </div>
      </div>
    </header>
  );
}