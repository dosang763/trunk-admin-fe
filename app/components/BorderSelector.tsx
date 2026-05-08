import classNames from "classnames";
import Image from "next/image";
import React, { useRef } from "react";
import { EAiWebtoonStory3BorderType } from "../constants/enumBE";
import useOutsideClick from "../hooks/useOutsideClick";

export const borderOptions: { type: EAiWebtoonStory3BorderType; icon: string }[] = [
  { type: EAiWebtoonStory3BorderType.LEFT, icon: "/icons/icon-border-left.png" },
  { type: EAiWebtoonStory3BorderType.RIGHT, icon: "/icons/icon-border-right.png" },
  { type: EAiWebtoonStory3BorderType.LEFT_RIGHT, icon: "/icons/icon-border-left-right.png" },
  { type: EAiWebtoonStory3BorderType.BOTTOM, icon: "/icons/icon-border-bottom.png" },
  { type: EAiWebtoonStory3BorderType.TOP, icon: "/icons/icon-border-top.png" },
  { type: EAiWebtoonStory3BorderType.TOP_BOTTOM, icon: "/icons/icon-border-top-bottom.png" },
  { type: EAiWebtoonStory3BorderType.FULL, icon: "/icons/icon-border-outer.png" },
  { type: EAiWebtoonStory3BorderType.NONE, icon: "/icons/icon-border-none.png" },
];

interface BorderSelectorProps {
  selected: EAiWebtoonStory3BorderType | null;
  onChange: (type: EAiWebtoonStory3BorderType) => void;
}

export const BorderSelector: React.FC<BorderSelectorProps> = ({ selected, onChange }) => {
  const [open, setOpen] = React.useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  useOutsideClick({
    ref: dropdownRef,
    handler: () => setOpen(false),
  });
  return (
    <div className="flex flex-wrap gap-2 relative">
      <div className="cursor-pointer flex" onClick={() => setOpen(!open)}>
        <Image
          src={borderOptions.find((b) => b.type === selected)?.icon || ""}
          alt={borderOptions.find((b) => b.type === selected)?.type || "border icon"}
          width={32}
          height={32}
        />
      </div>
      {open && (
        <div
          className="absolute top-[100%] left-0 flex flex-wrap w-[200px] gap-2 p-2 bg-blue-100"
          ref={dropdownRef}
        >
          {borderOptions.map((option) => (
            <button
              key={option.type}
              onClick={() => {
                onChange(option.type);
                setOpen(false);
              }}
              className={classNames(
                "cursor-pointer flex w-[40px] h-[38px] p-[3px] hover:bg-blue-200",
                {
                  "bg-blue-200": option.type === selected,
                }
              )}
            >
              <Image src={option.icon} alt={option.type} width={32} height={32} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
