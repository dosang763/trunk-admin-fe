import useOutsideClick from "@/app/hooks/useOutsideClick";
import cn from "classnames";
import React, { useCallback, useEffect, useRef, useState } from "react";
import HalfArrowDownIcon from "../icons/HalfArrowDownIcon";

export type TOption = {
  gender?: string;
  label: string;
  value: string | number;
  style?: React.CSSProperties;
};

type Props = {
  options: TOption[];
  value?: string | number;
  allowBlank?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  optionsClass?: string;
  onChange?: (value: string | number, event: React.MouseEvent<HTMLDivElement>) => boolean | void;
  defaultValue?: string | number;
  customClassName?: string;
  placeholder?: string;
  customLabel?: string;
  dropdownPosition?: boolean;
  maxHeightDropdown?: string;
  isShowInputNumber?: boolean;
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
  dropdownPosition,
  maxHeightDropdown,
  isShowInputNumber = false,
}: Props) {
  const [selected, setSelected] = useState<TOption>(() => {
    if (defaultValue === undefined && placeholder && !allowBlank) {
      return {
        label: placeholder,
        value: "",
      };
    }

    return (
      options.find((option) => option.value === defaultValue) || {
        label: allowBlank ? "" : placeholder || "-- Please Select --",
        value: "",
      }
    );
  });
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
      setExpanded(false);
    },
    [onChange]
  );

  const handleCollapse = useCallback(() => {
    setExpanded(false);
  }, []);

  const getInputValue = useCallback(() => {
    if (!isShowInputNumber) return "";
    if (Number(defaultValue) < Number(options[0].value)) {
      return defaultValue;
    } else {
      return selected.label;
    }
  }, [defaultValue, isShowInputNumber, options, selected.label]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.replace(/\D/g, "");
      if (value === "") {
        setSelected({
          label: "1",
          value: 1,
        });
        if (onChange) {
          const syntheticEvent = {} as React.MouseEvent<HTMLDivElement>;
          onChange(options[0].value, syntheticEvent);
        }
        return;
      }

      const newNumber = parseInt(value, 10);
      if (!isNaN(newNumber) && newNumber >= 1 && newNumber <= 100) {
        setSelected({
          label: `${newNumber}`,
          value: newNumber,
        });
        if (onChange) {
          const syntheticEvent = {} as React.MouseEvent<HTMLDivElement>;
          onChange(newNumber, syntheticEvent);
        }
      }
    },
    [onChange, options]
  );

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
    const matchedOption = options.find((option) => option.value === defaultValue);

    if (defaultValue === undefined && placeholder && !allowBlank) {
      if (!matchedOption) {
        setSelected({
          label: placeholder,
          value: "",
        });
        return;
      }

      setSelected((prev) => {
        if (prev?.value === undefined) {
          return matchedOption;
        }

        return {
          label: placeholder,
          value: "",
        };
      });
      return;
    }

    if (matchedOption) {
      setSelected(matchedOption);
      return;
    }

    setSelected({
      label: allowBlank ? "" : placeholder || "-- Please Select --",
      value: "",
    });
  }, [defaultValue, options, allowBlank, placeholder]);

  return (
    <div className="relative" ref={dropdownRef} tabIndex={0} id={`selection-box-${generatedId}`}>
      <div
        onClick={isShowInputNumber ? undefined : handleExpanded}
        className={cn(
          "relative w-full h-10 px-4 flex items-center selectBox cursor-pointer min-w-[110px] bg-white",
          "border-[2px] border-solid border-[#171717]/20 rounded-xl hover:border-[#171717]/30",
          "transition-all ease-in-out duration-300",
          {
            "cursor-not-allowed text-[#171717]/90  bg-[#171717]/10 border-[#171717]/10": disabled,
            "border-[#171717]/50 hover:border-[#171717]/50": expanded,
          },
          customClassName
        )}
      >
        <div
          className={cn("mr-6 text-[#171717]/90 leading-[22px] whitespace-nowrap", customLabel)}
          style={selected.style}
        >
          {isShowInputNumber ? (
            <input
              type="text"
              value={getInputValue()}
              onChange={handleInputChange}
              className="input-md border-none w-full h-full font-input outline-none p-0 rounded-none text-left text-[#171717]/90 text-sm"
            />
          ) : selected ? (
            selected.label
          ) : (
            children
          )}
        </div>

        <div
          className="absolute top-1/2 right-0 -translate-y-1/2 w-[25px] h-full flex items-center justify-center cursor-pointer"
          onClick={handleExpanded}
        >
          <HalfArrowDownIcon
            className={cn("w-[12px] h-[7px] transition-transform duration-300", {
              "rotate-180": expanded,
              "opacity-50 !cursor-default": disabled,
            })}
          />
        </div>
      </div>

      {expanded && (
        <div
          className={cn(
            "absolute z-20 left-0 right-0 bg-white rounded-md drop-shadow-[0px_4px_20px_rgba(0,0,0,0.08)]",
            "transition-all duration-300 ease-in overflow-auto scrollbar-thin",
            expanded ? (maxHeightDropdown ? maxHeightDropdown : "max-h-[430px]") : "max-h-0 h-0",
            dropdownPosition ? "bottom-[calc(100%+8px)]" : "top-full",
            optionsClass
          )}
          id={`selection-list-${generatedId}`}
          style={{
            top: dropdownPosition ? "auto" : selectionPostion,
            marginTop: dropdownPosition ? "0" : selectionPostion ? "0" : "8px",
          }}
        >
          {options?.map((option, index) => (
            <div
              onClick={(e) => {
                handleItemOnClick(option, e);
              }}
              key={index}
              className="px-4 py-[10px] hover:bg-[#171717]/[.07] leading-5 text-sm cursor-pointer"
            >
              <option value={option.value} style={option.style}>
                {option.label}
              </option>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SelectBox;
