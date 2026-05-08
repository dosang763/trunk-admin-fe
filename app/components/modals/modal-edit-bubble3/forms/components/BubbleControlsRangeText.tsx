import { AIWebtoonStory } from "@/app/API/AIChapterService3.type";
import SelectBox from "@/app/components/bases/SelectBox";
import { FONT_FAMILY, FONTS, fontWeightMap } from "@/app/constants/font";
import { fontSizes, getFontStyles, getFontWeightName } from "@/app/utils/utils";
import classNames from "classnames";
import React, { useCallback, useEffect } from "react";
import { BubbleDetail } from "../../Bubbles3";
import { getOriginalFontFamily } from "../../patterns/bubbleUtils";
import { TStyleRangeSelected } from "../hooks/useBubbleForm";
import { TextColorPicker } from "./TextColorPicker";

interface BubbleControlsRangeTextProps {
  textColorPickerRef: React.RefObject<HTMLDivElement>;
  isGenerating: boolean;
  textColorPickerVisible: boolean;
  setTextColorPickerVisible: React.Dispatch<React.SetStateAction<boolean>>;
  handleChangeColorPick: (color: string) => void;
  handleChangeFontFamilyPick: (fontFamily: string, fontWeight: string) => void;
  handleChangeFontWeightPick: (fontWeight: string | number) => void;
  handleChangeFontSizePick: (fontSize: number) => void;
  handleChangeFontStylePick: (fontStyle: string) => void;
  aiWebtoonStory?: AIWebtoonStory;
  bubbleInfo?: BubbleDetail;
  styleRangeSelected?: TStyleRangeSelected;
  selectionRange: { start: number; end: number };
}

const BubbleControlsRangeText: React.FC<BubbleControlsRangeTextProps> = ({
  textColorPickerRef,
  isGenerating,
  textColorPickerVisible,
  setTextColorPickerVisible,
  handleChangeColorPick,
  handleChangeFontFamilyPick,
  handleChangeFontWeightPick,
  handleChangeFontSizePick,
  handleChangeFontStylePick,
  aiWebtoonStory,
  bubbleInfo,
  styleRangeSelected,
  selectionRange,
}) => {
  const [color, setColor] = React.useState<string>(
    bubbleInfo?.bubbleFontColor || aiWebtoonStory?.dialogueColor || ""
  );
  const [fontWeight, setFontWeight] = React.useState<string>(bubbleInfo?.fontWeight || "regular");
  const [fontFamily, setFontFamily] = React.useState<string>(bubbleInfo?.fontFamily || "Anime Ace");
  const [fontSize, setFontSize] = React.useState<string>(String(bubbleInfo?.fontSize || "16"));
  const [fontStyle, setFontStyle] = React.useState<string>(bubbleInfo?.fontStyle || "normal");

  useEffect(() => {
    if (
      styleRangeSelected?.from === selectionRange?.start &&
      styleRangeSelected?.to === selectionRange?.end
    ) {
      if (styleRangeSelected.color) {
        setColor(styleRangeSelected.color);
        handleChangeColorPick(styleRangeSelected.color);
      }
      if (styleRangeSelected.fontWeight) {
        setFontWeight(getFontWeightName(Number(styleRangeSelected.fontWeight)));
        handleChangeFontWeightPick(styleRangeSelected.fontWeight);
      }
      if (styleRangeSelected.fontSize) {
        setFontSize(String(styleRangeSelected.fontSize));
        handleChangeFontSizePick(Number(styleRangeSelected.fontSize));
      }
      if (styleRangeSelected.fontStyle) {
        setFontStyle(styleRangeSelected.fontStyle);
        handleChangeFontStylePick(styleRangeSelected.fontStyle);
      }

      if (styleRangeSelected.fontFamily) {
        const originalFontFamily = getOriginalFontFamily(styleRangeSelected.fontFamily);
        if (originalFontFamily) {
          setFontFamily(originalFontFamily);
          handleChangeFontFamilyPick(originalFontFamily, styleRangeSelected.fontWeight || "400");
        }
      }
    }
  }, [
    styleRangeSelected,
    selectionRange,
    handleChangeFontSizePick,
    handleChangeFontStylePick,
    handleChangeFontFamilyPick,
    handleChangeColorPick,
    handleChangeFontWeightPick,
  ]);

  // Handle font style toggle (italic/normal)
  const handleFontStyle = useCallback(() => {
    const newStyle = fontStyle === "italic" ? "normal" : "italic";
    setFontStyle(newStyle);
    handleChangeFontStylePick(newStyle);
  }, [fontStyle, handleChangeFontStylePick]);

  // Handle color changes
  const handleInternalColorChange = useCallback(
    (newColor: string) => {
      setColor(newColor);
      handleChangeColorPick(newColor);
    },
    [handleChangeColorPick]
  );

  // Handle font family changes
  const handleFontFamilyChange = useCallback(
    (newFontFamily: string) => {
      const newFontWeight = Object.prototype.hasOwnProperty.call(
        FONT_FAMILY?.[newFontFamily as keyof typeof FONT_FAMILY] ?? {},
        "regular"
      )
        ? "regular"
        : "medium";

      setFontFamily(newFontFamily);
      setFontWeight(newFontWeight);
      handleChangeFontFamilyPick(newFontFamily, fontWeightMap[newFontWeight].toString());
    },
    [handleChangeFontFamilyPick]
  );

  // Handle font weight changes
  const handleFontWeightChange = useCallback(
    (newFontWeight: string) => {
      setFontWeight(newFontWeight);
      handleChangeFontWeightPick(fontWeightMap[newFontWeight]);
    },
    [handleChangeFontWeightPick]
  );

  // Handle font size changes
  const handleFontSizeChange = useCallback(
    (newFontSize: string) => {
      setFontSize(newFontSize);
      handleChangeFontSizePick(Number(newFontSize));
    },
    [handleChangeFontSizePick]
  );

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
          setColor={handleInternalColorChange}
          handleChangeColorPick={handleInternalColorChange}
          textColorPickerRef={textColorPickerRef}
          setTextColorPickerVisible={setTextColorPickerVisible}
        />
      </div>

      {/* Font family */}
      <div className="flex flex-row items-center gap-3">
        <div className="whitespace-nowrap text-[14px]">Font family:</div>
        <div>
          <SelectBox
            defaultValue={fontFamily}
            options={FONTS}
            onChange={(v: any) => handleFontFamilyChange(v.toString())}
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
            defaultValue={fontWeight}
            placeholder="Font style"
            options={getFontStyles(fontFamily)}
            onChange={(v: any) => handleFontWeightChange(v.toString())}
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
            defaultValue={fontSize}
            placeholder="Font size"
            options={fontSizes}
            onChange={(v: any) => handleFontSizeChange(v.toString())}
            customClassName="text-[14px] !w-[60px] !h-[30px]"
            disabled={isGenerating}
            isShowInputNumber
          />
        </div>
      </div>
    </div>
  );
};

export default BubbleControlsRangeText;
