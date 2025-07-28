import cn from "classnames";
import React, { useCallback, useEffect, useRef, useState } from "react";
import HalfArrowDownIcon from "../icons/HalfArrowDownIcon";
import useOutsideClick from "../../hooks/useOutsideClick";

export type TOption = {
  gender?: string;
  label: string;
  value: unknown;
};

type Props = {
  options: TOption[];
  value?: string | number;
  allowBlank?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  optionsClass?: string;
  onChange?: (value: any, event: React.MouseEvent<HTMLDivElement>) => boolean | void;
  defaultValue?: string | number;
  customClassName?: string;
  placeholder?: string;
  customLabel?: string;
};

function SelectBox({
  options,
  allowBlank,
  children,
  disabled = false,
  optionsClass = "",
  onChange,
  defaultValue,
  customClassName,
  placeholder,
  customLabel,
}: Props) {
  const [selected, setSelected] = useState<TOption>(
    options.find((option) => option.value === defaultValue) || {
      label: allowBlank ? "" : placeholder || "-- Please Select --",
      value: "",
    }
  );
  const [expanded, setExpanded] = useState<boolean>(false);
  const [selectionPostion, setSelectionPosition] = useState("");
  const [generatedId, setGeneratedId] = useState("");
  const handleExpanded = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (disabled) return;
      setExpanded((state) => !state);
    },
    [disabled]
  );

  const dropdownRef = useRef<HTMLDivElement>(null);
  useOutsideClick({
    ref: dropdownRef,
    handler: () => handleCollapse(),
  });

  const handleItemOnClick = useCallback(
    (option: TOption, event: React.MouseEvent<HTMLDivElement>) => {
      const res = onChange?.(option.value, event);
      if (res === false) return;
      setSelected(option);
    },
    [onChange]
  );

  const handleCollapse = useCallback(() => {
    setExpanded(false);
  }, []);

  useEffect(() => {
    const position = document
      .getElementById(`selection-list-${generatedId}`)
      ?.getBoundingClientRect();
    const clientHeight = window.innerHeight;
    const positionSelectBox = document
      .getElementById(`selection-box-${generatedId}`)
      ?.getBoundingClientRect();

    if (!position || !positionSelectBox) return;
    if (position?.height + positionSelectBox?.bottom + 50 > clientHeight) {
      setSelectionPosition(`-${position.height + 8}px`);
    } else {
      setSelectionPosition("");
    }
  }, [expanded, generatedId]);

  useEffect(() => {
    const random = `${Math.floor(Math.random() * 1000)}-${Math.floor(Math.random() * 10000)}`;
    setGeneratedId(random);
  }, []);

  useEffect(() => {
    setSelected(
      options.find((option) => option.value === defaultValue) || {
        label: allowBlank ? "" : placeholder || "-- Please Select --",
        value: "",
      }
    );
  }, [defaultValue, options, allowBlank, placeholder]);
  return (
    <div
      ref={dropdownRef}
      onClick={handleExpanded}
      className={cn(
        "relative h-10 px-4 flex items-center selectBox cursor-pointer min-w-[110px] bg-white",
        "border-[2px] border-solid border-[#171717]/20 rounded-xl hover:border-[#171717]/30",
        "transition-all ease-in-out duration-300",
        {
          "cursor-not-allowed text-[#171717]/90  bg-[#171717]/10 border-[#171717]/10": disabled,
          "border-[#171717]/50 hover:border-[#171717]/50": expanded,
        },
        customClassName
      )}
      tabIndex={0}
      // useOutsideClick={handleCollapse}
      id={`selection-box-${generatedId}`}
    >
      <div
        className={cn(
          "mr-6 text-[#171717]/90 leading-[22px] whitespace-nowrap select-none",
          customLabel
        )}
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 1,
          WebkitBoxOrient: "vertical",
          textOverflow: "ellipsis",
          overflow: "hidden",
          overflowWrap: "anywhere",
          wordBreak: "break-all",
        }}
      >
        {selected ? selected.label : children}
      </div>

      <div className="absolute top-1/2 right-4 -translate-y-1/2">
        <HalfArrowDownIcon
          className={cn("w-[12px] h-[7px] transition-transform duration-300", {
            "rotate-180 ": expanded,
            "opacity-50": disabled,
          })}
        />
      </div>
      {expanded && (
        <div
          className={cn(
            "absolute z-10 left-0 right-0 top-full bg-white rounded-md drop-shadow-[0px_4px_20px_rgba(0,0,0,0.08)] ",
            "transition-all duration-300 ease-in overflow-auto scrollbar-thin",
            expanded ? "max-h-[430px]" : "max-h-0 h-0",
            optionsClass
          )}
          id={`selection-list-${generatedId}`}
          style={{
            top: selectionPostion,
            marginTop: selectionPostion ? "0" : "8px",
          }}
        >
          {options?.map((option, index) => (
            <div
              onClick={(e) => {
                handleItemOnClick(option, e);
              }}
              key={index}
              className="px-4 py-[10px] hover:bg-[#171717]/[.07] leading-5"
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SelectBox;
