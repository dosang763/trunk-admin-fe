import cn from "classnames";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import HalfArrowDownIcon from "../icons/HalfArrowDownIcon";

export type TOption = {
  gender?: string;
  label: string;
  value: string | number;
};

type Props = {
  options: TOption[];
  value?: (string | number)[];
  allowBlank?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  optionsClass?: string;
  onChange?: (
    value: (string | number)[],
    event: React.MouseEvent<HTMLDivElement>
  ) => boolean | void;
  defaultValue?: (string | number)[];
  customClassName?: string;
  placeholder?: string;
  customLabel?: string;
  maxHeightDropdown?: string;
};

function SelectMultiple({
  options,
  allowBlank,
  children,
  disabled = false,
  optionsClass = "",
  onChange,
  defaultValue = [],
  customClassName,
  placeholder,
  customLabel,
  maxHeightDropdown,
}: Props) {
  const [selected, setSelected] = useState<TOption[]>(
    options.filter((option) => defaultValue.includes(option.value)) || []
  );
  const [expanded, setExpanded] = useState<boolean>(false);
  const [generatedId, setGeneratedId] = useState("");

  const handleToggleExpand = useCallback(
    (e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
      e.stopPropagation();
      if (disabled) return;
      setExpanded((prev) => !prev);
    },
    [disabled]
  );

  const dropdownRef = useRef<HTMLDivElement>(null);
  useOutsideClick({
    ref: dropdownRef,
    handler: () => setExpanded(false),
  });

  const handleItemOnClick = useCallback(
    (option: TOption, event: React.MouseEvent<HTMLDivElement>) => {
      event.stopPropagation();
      let newSelection = [...selected];
      if (newSelection.find((item) => item.value === option.value)) {
        newSelection = newSelection.filter((item) => item.value !== option.value);
      } else {
        newSelection.push(option);
      }
      setSelected(newSelection);
      onChange?.(
        newSelection.map((item) => item.value),
        event
      );
    },
    [onChange, selected]
  );

  useEffect(() => {
    const random = `${Math.floor(Math.random() * 1000)}-${Math.floor(Math.random() * 10000)}`;
    setGeneratedId(random);
  }, []);

  useEffect(() => {
    setSelected(options.filter((option) => defaultValue.includes(option.value)) || []);
  }, [defaultValue, options]);

  return (
    <div
      ref={dropdownRef}
      className={cn(
        "relative w-full min-h-[40px] h-full  flex items-center cursor-pointer bg-white",

        "border-[2px] border-solid border-[#171717]/20 rounded-xl hover:border-[#171717]/30",
        "transition-all ease-in-out duration-300",
        {
          "cursor-not-allowed text-[#171717]/90 bg-[#171717]/10 border-[#171717]/10": disabled,
          "border-[#171717]/50 hover:border-[#171717]/50": expanded,
        },
        customClassName
      )}
      tabIndex={0}
      id={`selection-box-${generatedId}`}
    >
      <div className="relative w-full" onClick={(e) => handleToggleExpand(e)}>
        <div
          className={cn(
            "mr-6 text-[#171717]/90 leading-[22px] min-h-[40px] flex items-center h-full max-h-[100px] overflow-y-auto scrollbar-thin relative px-4",
            customLabel
          )}
        >
          {selected.length > 0
            ? selected.map((item) => item.label).join(", ")
            : children || placeholder || "-- Please Select --"}
        </div>

        {expanded && (
          <div
            className={cn(
              "absolute z-10 left-0 right-0 top-full bg-white rounded-md drop-shadow-md overflow-auto scrollbar-thin",
              maxHeightDropdown ? maxHeightDropdown : "max-h-[300px]",
              optionsClass
            )}
            id={`selection-list-${generatedId}`}
          >
            {options?.map((option, index) => (
              <div
                onClick={(e) => handleItemOnClick(option, e)}
                key={index}
                className={cn(
                  "px-4 py-[10px] flex items-center hover:bg-[#171717]/[.07] leading-5",
                  {
                    "bg-[#171717]/10": selected.find((item) => item.value === option.value),
                  }
                )}
              >
                <input
                  type="checkbox"
                  checked={!!selected.find((item) => item.value === option.value)}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleItemOnClick(option, e as any);
                  }}
                  className="mr-2 cursor-pointer"
                />
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="absolute top-1/2 right-4 -translate-y-1/2">
        <Button onClick={handleToggleExpand}>
          <HalfArrowDownIcon
            className={cn("w-[12px] h-[7px] transition-transform duration-300", {
              "rotate-180 ": expanded,
              "opacity-50": disabled,
            })}
          />
        </Button>
      </div>
    </div>
  );
}

export default SelectMultiple;
