import { IText3 } from "@/app/API/AIChapterService3.type";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import AlignCenterIcon from "@/app/components/icons/AlignCenterIcon";
import AlignLeftIcon from "@/app/components/icons/AlignLeftIcon";
import AlignRightIcon from "@/app/components/icons/AlignRightIcon";
import PickColorTextIcon from "@/app/components/icons/PickCorlorTextIcon";
import { FONTS } from "@/app/constants/font";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import { fontSizes, resizeTextareaByContent, stylesColorPicker } from "@/app/utils/utils";
import classNames from "classnames";
import React from "react";
import { SketchPicker } from "react-color";
import { TextareaHighlight } from "./components/TextareaHighlight";
import { useTextForm } from "./hooks/useTextForm";

const alignmentOptions = [
  { value: "left", label: <AlignLeftIcon /> },
  { value: "center", label: <AlignCenterIcon /> },
  { value: "right", label: <AlignRightIcon /> },
] as const;

interface FormTextProps {
  index?: number;
  text?: IText3;
  isGenerating: boolean;
  onChange: (b: Partial<IText3>) => void;
  onDelete: (idx: number) => void;
}

const FormText: React.FC<FormTextProps> = ({ index, text, isGenerating, onChange, onDelete }) => {
  const {
    RefContentTextArea,
    textColorPickerRef,
    textColorPickerVisible,
    selectedFontColor,
    innerContentText,
    fontStyle,
    setTextColorPickerVisible,
    handleTextChange,
    handleFontStyle,
    handleColorChange,
    handleAlignmentChange,
    handleFontFamilyChange,
    handleFontWeightChange,
    handleFontSizeChange,
    getFontStyles,
    selectionRange,
    addHighlightFragmentContentText,
  } = useTextForm(text, index, onChange);

  useOutsideClick({
    ref: textColorPickerRef,
    handler: () => setTextColorPickerVisible(false),
  });

  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    handleTextChange(value);
    resizeTextareaByContent(e.target);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 relative">
        <div className="flex flex-col gap-2">
          <div className="font-bold">Content</div>
          <TextareaHighlight
            value={innerContentText}
            onChange={(event) => {
              handleTextAreaChange(event);
              resizeTextareaByContent(event.target);
            }}
            onSelect={addHighlightFragmentContentText}
            innerRef={RefContentTextArea}
            selectionRange={selectionRange}
            isGenerating={isGenerating}
          />
        </div>
        <div className="flex flex-row items-center gap-3">
          <div
            onClick={handleFontStyle}
            className={classNames(
              "cursor-pointer w-[24px] flex items-center justify-center italic text-[14px] border rounded-[4px] font-serif select-none",
              fontStyle === "italic" ? "text-white bg-gray-500" : "text-gray-500 bg-gray-200"
            )}
          >
            I
          </div>
          <Button
            className="w-[24px] h-[24px] flex items-center justify-center italic text-[14px] border rounded-[4px] font-serif select-none bg-gray-200"
            onClick={() => setTextColorPickerVisible(!textColorPickerVisible)}
          >
            <PickColorTextIcon />
          </Button>
          <div className="flex flex-row items-center gap-3">
            <div className="flex gap-2">
              {alignmentOptions.map((option) => (
                <button
                  key={option.value}
                  className={classNames("w-8 h-8 flex items-center justify-center rounded border", {
                    "bg-gray-200 border-gray-400": text?.textAlign === option.value,
                    "border-gray-200 hover:bg-gray-100": text?.textAlign !== option.value,
                  })}
                  onClick={() => handleAlignmentChange(option.value)}
                  disabled={isGenerating}
                  title={`Align ${option.value}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        {textColorPickerVisible && (
          <div
            style={{ position: "absolute", zIndex: 10, top: "30px" }}
            className="flex flex-col gap-2 bg-white p-2 rounded-lg border border-gray-200"
            ref={textColorPickerRef}
          >
            <SketchPicker
              color={selectedFontColor}
              onChange={handleColorChange}
              disableAlpha={false}
              styles={stylesColorPicker}
            />
          </div>
        )}
        {/* Font family */}
        <div className="flex flex-row items-center gap-3">
          <div className="whitespace-nowrap text-[14px]">Font family:</div>
          <div>
            <SelectBox
              defaultValue={text?.fontFamily}
              options={FONTS}
              onChange={(value) => handleFontFamilyChange(String(value))}
              customClassName="text-[14px] !w-[250px] !h-[30px]"
              maxHeightDropdown="max-h-[210px]"
              disabled={isGenerating}
              dropdownPosition={false}
            />
          </div>
        </div>
        {/* Font style */}
        <div className="flex flex-row items-center gap-3">
          <div className="whitespace-nowrap text-[14px]">Font style:</div>
          <div>
            <SelectBox
              defaultValue={String(text?.fontWeight)}
              placeholder="Font style"
              options={getFontStyles()}
              onChange={(value) => handleFontWeightChange(String(value))}
              customClassName="text-[14px] !w-[100px] !h-[30px]"
              disabled={isGenerating}
              dropdownPosition={true}
            />
          </div>
        </div>
        {/* Font size */}
        <div className="flex flex-row items-center gap-3">
          <div className="whitespace-nowrap text-[14px]">Font size:</div>
          <div>
            <SelectBox
              defaultValue={String(text?.fontSize)}
              placeholder="Font size"
              options={fontSizes}
              onChange={(value) => handleFontSizeChange(String(value))}
              customClassName="text-[14px] !w-[60px] !h-[30px]"
              maxHeightDropdown="max-h-[210px]"
              disabled={isGenerating}
              isShowInputNumber
            />
          </div>
        </div>
        <div className="">
          <Button
            className="btn btn-primary px-6 py-2 rounded-lg"
            onClick={() => index !== undefined && onDelete(index)}
            disabled={isGenerating}
          >
            Delete Text
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FormText;
