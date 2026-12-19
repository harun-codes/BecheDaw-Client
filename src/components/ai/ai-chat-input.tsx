import {
  SendHorizontal,
  LoaderCircle
} from "lucide-react";

import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent
} from "react";

interface AIChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export default function AIChatInput({
  onSend,
  disabled
}: AIChatInputProps) {
  const [value, setValue] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (event?: FormEvent) => {
    event?.preventDefault();

    const message = value.trim();

    if (!message || disabled) {
      return;
    }

    onSend(message);

    setValue("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="shrink-0 border-t border-slate-200 bg-white px-4 pb-3 pt-4">
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-[#f7faf8] p-2 transition-all focus-within:border-[#075e46] focus-within:ring-2 focus-within:ring-emerald-100"
      >
        <textarea
          ref={textareaRef}
          value={value}
          rows={1}
          maxLength={500}
          aria-label="Shopping assistant message"
          placeholder="What are you looking for?"
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setValue(event.target.value);

            event.target.style.height = "auto";

            event.target.style.height = `${Math.min(
              event.target.scrollHeight,
              110
            )}px`;
          }}
          className="max-h-[110px] min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[14px] leading-5 text-[#172033] outline-none placeholder:text-slate-400"
        />

        <button
          type="submit"
          disabled={!value.trim() || disabled}
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#075e46] text-white transition-all hover:bg-[#064b39] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {disabled ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            <SendHorizontal size={19} />
          )}
        </button>
      </form>

      <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
        <p className="text-[10px] text-slate-500">
          Check listing details before buying.
        </p>

        <span
          className={`text-[10px] ${
            value.length >= 450
              ? "text-amber-600"
              : "text-slate-400"
          }`}
        >
          {value.length}/500
        </span>
      </div>
    </div>
  );
}