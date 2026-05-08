import { resizeTextareaByContent } from "@/app/utils/utils";
import React, { useEffect, useRef, useState } from "react";

interface TextareaHighlightProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSelect: (event: React.SyntheticEvent<HTMLTextAreaElement>) => void;
  innerRef: React.RefObject<HTMLTextAreaElement>;
  selectionRange: { start: number; end: number } | null;
  isGenerating: boolean;
}

export const TextareaHighlight: React.FC<TextareaHighlightProps> = ({
  value,
  onChange,
  onSelect,
  innerRef,
  selectionRange,
  isGenerating,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const fakeTextareaRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (innerRef.current && fakeTextareaRef.current) {
      resizeTextareaByContent(innerRef.current);
      fakeTextareaRef.current.style.height = `${innerRef.current.scrollHeight}px`;
    }
  }, [innerRef, value]);

  const handleFakeClick = () => {
    if (innerRef.current) {
      innerRef.current.focus();
      if (selectionRange) {
        innerRef.current.setSelectionRange(selectionRange.start, selectionRange.end);
      }
    }
  };

  const escapeHTML = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const getHighlightedHTML = (text: string, sel: { start: number; end: number } | null) => {
    if (!sel || sel.start === sel.end) return escapeHTML(text);
    const { start, end } = sel;
    const escaped = escapeHTML(text);
    return (
      `<span>${escaped.slice(0, start)}</span>` +
      `<span style="background-color: rgb(0 95 202); color: white">${escaped.slice(
        start,
        end
      )}</span>` +
      `<span>${escaped.slice(end)}</span>`
    );
  };

  const sharedClassName =
    "border rounded w-full p-2 overflow-hidden outline-none min-h-[64px] resize-none";

  return (
    <div ref={wrapperRef} className="relative">
      <textarea
        ref={innerRef}
        className={`${sharedClassName} ${
          isFocused ? "block" : "absolute opacity-0 -z-10"
        } whitespace-pre-wrap break-words`}
        value={value}
        onChange={onChange}
        onSelect={onSelect}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={isGenerating}
        id="modal-edit-textarea"
        name="modal-edit-textarea"
        onMouseLeave={() => setIsFocused(false)}
      />

      <div
        ref={fakeTextareaRef}
        className={`${sharedClassName} ${
          isFocused ? "absolute opacity-0 -z-10 min-h-full" : "block select-none"
        } whitespace-pre-wrap break-words outline-none bg-white cursor-text`}
        onClick={handleFakeClick}
        onMouseUp={handleFakeClick}
        dangerouslySetInnerHTML={{ __html: getHighlightedHTML(value, selectionRange) }}
        onMouseEnter={() => {
          setIsFocused(true);
          handleFakeClick();
        }}
      />
    </div>
  );
};
