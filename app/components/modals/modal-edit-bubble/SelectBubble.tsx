import useOutsideClick from "@/app/hooks/useOutsideClick";
import classNames from "classnames";
import React, { useEffect, useRef, useState } from "react";
import HalfArrowDownIcon from "../../icons/HalfArrowDownIcon";

const SelectBoxWithGrid = ({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>(value);
  useEffect(() => {
    setSelectedOption(value);
  }, [value]);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const selectedOptionRef = useRef<HTMLDivElement>(null);

  useOutsideClick({
    ref: dropdownRef,
    handler: () => setIsOpen(false),
  });

  useEffect(() => {
    if (isOpen && selectedOptionRef.current) {
      selectedOptionRef.current.scrollIntoView({
        behavior: "auto",
        block: "center",
      });
    }
  }, [isOpen]);
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isOpen]);

  const handleOptionClick = (option: { value: string; label: string }) => {
    setSelectedOption(option.value);
    setIsOpen(false);
    onChange(option.value);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    option: { value: string; label: string }
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      handleOptionClick(option);
    }
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={classNames(
          "relative w-full h-10 px-4 flex items-center selectBox cursor-pointer min-w-[110px] bg-white",
          "border-[2px] border-solid border-[#171717]/20 rounded-xl hover:border-[#171717]/30",
          "transition-all ease-in-out duration-300",
          {
            "border-[#171717]/50 hover:border-[#171717]/50": isOpen,
          },
          {
            "cursor-not-allowed text-[#171717]/90  bg-[#171717]/10 border-[#171717]/10": disabled,
          }
        )}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label="Select an option"
      >
        <div className="flex items-center justify-start w-full">
          {selectedOption ? (
            <>
              <div className="flex flex-col text-left">
                <span className="font-medium">
                  {options.find((o) => o.value === selectedOption)?.label}
                </span>
              </div>
            </>
          ) : (
            <span className="text-gray-500 text-left">Select a destination</span>
          )}
        </div>
        <HalfArrowDownIcon
          className={classNames("w-[12px] h-[7px] transition-transform duration-300", {
            "rotate-180": isOpen,
          })}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-lg shadow-lg z-10"
          role="listbox"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 max-h-[315px] overflow-y-auto">
            {options.map((option) => (
              <div
                key={option.value}
                ref={selectedOption === option.value ? selectedOptionRef : null}
                onClick={() => handleOptionClick(option)}
                onKeyDown={(e) => handleKeyDown(e, option)}
                className={`cursor-pointer p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 ${
                  selectedOption === option.value ? "ring-2 ring-blue-500" : ""
                }`}
                role="option"
                aria-selected={selectedOption === option.value}
                tabIndex={0}
              >
                <div className="space-y-2">
                  <img
                    src={option.image}
                    alt={option.label}
                    className="w-full h-20  rounded-lg"
                    onError={(e) => {
                      if (e.target instanceof HTMLImageElement) {
                        e.target.src =
                          "https://images.unsplash.com/photo-1609743522653-52354461eb27";
                      }
                    }}
                  />
                  <div>
                    <h3 className="font-medium text-gray-900">{option.label}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectBoxWithGrid;

const options = [
  { label: "Speech", value: "speech", image: "/svg/bubble/1.jpg" },
  { label: "Ellipse", value: "ellipse", image: "/svg/bubble/2.jpg" },
  { label: "Circle", value: "circle", image: "/svg/bubble/3.jpg" },
  { label: "Thought", value: "thought", image: "/svg/bubble/4.jpg" },
  { label: "Pointed Arcs", value: "pointedArcs", image: "/svg/bubble/5.jpg" },
  { label: "Shout", value: "shout", image: "/svg/bubble/6.jpg" },
  { label: "Caption with Tail", value: "caption-withTail", image: "/svg/bubble/7.jpg" },
  // {
  //     label: "caption-withTail",
  //     value: "caption-withTail",
  // },
];
