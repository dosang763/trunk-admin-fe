import { useEffect, useRef, useState } from "react";
import useOutsideClick from "../hooks/useOutsideClick";
import { Button } from "./bases/Button";

interface CutInfoBoxProps {
  cutId: number;
  info: string;
  onClose: () => void;
  onSave: (info: string) => void;
}

export const CutInfoBox = ({ cutId, info, onClose, onSave }: CutInfoBoxProps) => {
  const rfInfoBoxId = useRef<HTMLDivElement>(null);
  const cutInfoRef = useRef<HTMLTextAreaElement | null>(null);
  const [editedInfo, setEditedInfo] = useState(info);
  const [isOverflowRight, setIsOverflowRight] = useState(false);
  const [isReady, setIsReady] = useState(false); // wait for calculation to finish before showing box

  const setAutoResizeRef = (
    refContainer: React.MutableRefObject<
      HTMLTextAreaElement | null | (HTMLTextAreaElement | null)[]
    >,
    index?: number
  ) => {
    return (element: HTMLTextAreaElement | null) => {
      if (element) {
        element.style.height = "auto";
        element.style.height = `${element.scrollHeight}px`;
      }

      if (typeof index === "number") {
        if (Array.isArray(refContainer.current)) {
          refContainer.current[index] = element;
        }
      } else {
        refContainer.current = element;
      }
    };
  };

  useOutsideClick({
    ref: rfInfoBoxId,
    handler: onClose,
  });

  useEffect(() => {
    const box = rfInfoBoxId.current;
    if (box) {
      requestAnimationFrame(() => {
        const rect = box.getBoundingClientRect();
        const overflowRight = rect.right > window.innerWidth;
        setIsOverflowRight(overflowRight);
        setIsReady(true);
      });
    }
  }, []);

  if (!isReady) {
    return <div className="invisible absolute w-[400px]" ref={rfInfoBoxId} />;
  }

  return (
    <div
      ref={rfInfoBoxId}
      className={`absolute top-[32px] ${
        isOverflowRight ? "right-0" : "left-[31px]"
      } bg-white border border-gray-300 p-3 rounded shadow-md w-[400px] max-w-[calc(100vw-6px)] z-10`}
    >
      <div className="absolute top-1 right-2">
        <button onClick={onClose} className="text-gray-500 hover:text-red-500">
          ✕
        </button>
      </div>
      <h3 className="text-sm font-bold mb-1">Cut info</h3>

      <textarea
        ref={setAutoResizeRef(cutInfoRef)}
        value={editedInfo}
        placeholder="Write cut info"
        className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
        onChange={(e) => setEditedInfo(e.target.value)}
      />

      <Button
        className="btn btn-primary btn-md w-[100px] gap-[5px]"
        onClick={() => onSave(editedInfo)}
      >
        Save
      </Button>
    </div>
  );
};
