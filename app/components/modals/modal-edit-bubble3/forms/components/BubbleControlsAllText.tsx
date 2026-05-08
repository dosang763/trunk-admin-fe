import React from "react";
import classNames from "classnames";
import { BubbleDetail } from "../../Bubbles3";
import { TextColorPicker } from "./TextColorPicker";
import SelectBox from "@/app/components/bases/SelectBox";
import { FONT_FAMILY, FONTS } from "@/app/constants/font";
import { fontSizes, getFontStyles } from "@/app/utils/utils";

interface BubbleControlsAllTextProps {
  bubbleInfo?: BubbleDetail;
  isGenerating: boolean;
  fontStyle: string;
  handleFontStyle: () => void;
  textColorPickerVisible: boolean;
  color: string;
  setColor: React.Dispatch<React.SetStateAction<string>>;
  handleChangeColorPick: (color: string) => void;
  textColorPickerRef: React.RefObject<HTMLDivElement>;
  setTextColorPickerVisible: React.Dispatch<React.SetStateAction<boolean>>;
  hasValidSelection: boolean;
  onChange: (value: Partial<BubbleDetail>) => void;
}

const BubbleControlsAllText: React.FC<BubbleControlsAllTextProps> = ({
  bubbleInfo,
  isGenerating,
  fontStyle,
  handleFontStyle,
  textColorPickerVisible,
  color,
  setColor,
  handleChangeColorPick,
  textColorPickerRef,
  setTextColorPickerVisible,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2 relative">
      <div className="flex flex-row items-center gap-2">
        <div className="font-bold">Dialogue Text</div>
        <div
          onClick={handleFontStyle}
          className={classNames(
            "cursor-pointer w-[24px] flex items-center justify-center italic text-[14px] border rounded-[4px] font-serif select-none",
            fontStyle === "italic" ? "text-white bg-gray-500" : "text-gray-500 bg-gray-200"
          )}
        >
          I
        </div>

        <TextColorPicker
          textColorPickerVisible={textColorPickerVisible}
          color={color}
          setColor={setColor}
          handleChangeColorPick={handleChangeColorPick}
          textColorPickerRef={textColorPickerRef}
          setTextColorPickerVisible={setTextColorPickerVisible}
        />
      </div>

      {/* Font family */}
      <div className="flex flex-row items-center gap-3">
        <div className="whitespace-nowrap text-[14px]">Font family:</div>
        <div>
          <SelectBox
            defaultValue={bubbleInfo?.fontFamily}
            options={FONTS}
            onChange={(v: any) => {
              onChange({
                fontFamily: v.toString(),
                fontWeight: Object.prototype.hasOwnProperty.call(
                  FONT_FAMILY?.[v.toString() as keyof typeof FONT_FAMILY] ?? {},
                  "regular"
                )
                  ? "regular"
                  : "medium",
              });
            }}
            customClassName="text-[14px] !w-[250px] !h-[30px]"
            disabled={isGenerating}
          />
        </div>
      </div>

      {/* Font style */}
      <div className="flex flex-row items-center gap-3">
        <div className="whitespace-nowrap text-[14px]">Font style:</div>
        <div>
          <SelectBox
            defaultValue={String(bubbleInfo?.fontWeight)}
            placeholder="Font style"
            options={getFontStyles(bubbleInfo?.fontFamily ?? "")}
            onChange={(v: any) => {
              onChange({
                fontWeight: v.toString() as BubbleDetail["fontWeight"],
              });
            }}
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
            defaultValue={String(bubbleInfo?.fontSize)}
            placeholder="Font size"
            options={fontSizes}
            onChange={(v: any) => {
              onChange({
                fontSize: Number(v),
              });
            }}
            customClassName="text-[14px] !w-[60px] !h-[30px]"
            disabled={isGenerating}
            isShowInputNumber
          />
        </div>
      </div>
    </div>
  );
};

export default BubbleControlsAllText;
