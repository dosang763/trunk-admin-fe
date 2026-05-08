import { AIWebtoonStory } from "@/app/API/AIChapterService3.type";
import { resizeTextareaByContent } from "@/app/utils/utils";
import React from "react";
import { BubbleDetail } from "../Bubbles3";
import SelectBoxWithGrid from "../SelectBubble";

import { Characters2 } from "@/app/API/AIChapterService2.type";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import { BubbleColorPicker } from "./components/BubbleColorPicker";
import BubbleControlsAllText from "./components/BubbleControlsAllText";
import BubbleControlsRangeText from "./components/BubbleControlsRangeText";
import { BubbleSizeControls } from "./components/BubbleSizeControls";
import { TextareaHighlight } from "./components/TextareaHighlight";
import { useBubbleForm, useCharacterOptions } from "./hooks/useBubbleForm";

interface FormBubbleProps {
  bubbles: (BubbleDetail | undefined)[];
  indexBubble: number;
  isGenerating: boolean;
  charactersInFrame: Characters2[];
  onChange: (value: Partial<BubbleDetail>) => void;
  onDelete: (index: number) => void;
  aiWebtoonStory?: AIWebtoonStory;
}

const FormBubble: React.FC<FormBubbleProps> = ({
  bubbles,
  indexBubble,
  isGenerating,
  charactersInFrame,
  onChange,
  onDelete,
  aiWebtoonStory,
}) => {
  const bubbleInfo = bubbles[indexBubble];
  const colorPickerRef = React.useRef<HTMLDivElement>(null);
  const textColorPickerRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  useOutsideClick({
    ref: [colorPickerRef, buttonRef],
    handler: () => setColorPickerVisible(false),
  });

  useOutsideClick({
    ref: textColorPickerRef,
    handler: () => setTextColorPickerVisible(false),
  });

  const {
    colorPickerVisible,
    setColorPickerVisible,
    backgroundColor,
    borderdColor,
    fontStyle,
    activeTab,
    setActiveTab,
    textColorPickerVisible,
    setTextColorPickerVisible,
    innerContent,
    setInnerContent,
    color,
    setColor,
    rfContent,
    handleColorChange,
    handleStrokeColorChange,
    handleFontStyle,
    addHighlightFragment,
    handleChangeColorPick,
    restoreSelection,
    selectionRange,
    handleChangeFontSizePick,
    handleChangeFontFamilyPick,
    handleChangeFontWeightPick,
    handleChangeFontStylePick,
    hasValidSelection,
    styleRangeSelected,
  } = useBubbleForm(bubbleInfo, onChange, aiWebtoonStory);

  const optionCharacter = useCharacterOptions(charactersInFrame);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <div className="font-bold">Speaker</div>
        <SelectBox
          customClassName="text-[14px] max-w-[200px] min-w-[130px] !border-[1px]"
          placeholder="Select Speaker"
          options={optionCharacter}
          defaultValue={
            bubbleInfo?.characterUuid === null || bubbleInfo?.characterUuid === ""
              ? "none"
              : bubbleInfo?.characterUuid
          }
          onChange={(value: any) =>
            onChange({
              characterUuid: (value === "none" ? "" : value).toString(),
            })
          }
          disabled={isGenerating}
        />
      </div>
      <div className="flex flex-col gap-2 relative">
        <div className="font-bold">Dialogue Context</div>
        <TextareaHighlight
          value={innerContent}
          onChange={(event) => {
            setInnerContent(event.target.value);
            resizeTextareaByContent(event.target);
          }}
          onSelect={addHighlightFragment}
          innerRef={rfContent}
          selectionRange={selectionRange}
          isGenerating={isGenerating}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="font-bold">Bubble Type</div>
        <SelectBoxWithGrid
          value={bubbleInfo?.bubbleType ?? ""}
          onChange={(v: any) =>
            onChange({
              bubbleType: v.toString(),
            })
          }
          disabled={isGenerating}
        />
      </div>

      <BubbleColorPicker
        colorPickerVisible={colorPickerVisible}
        setColorPickerVisible={setColorPickerVisible}
        backgroundColor={backgroundColor}
        borderdColor={borderdColor}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        handleColorChange={handleColorChange}
        handleStrokeColorChange={handleStrokeColorChange}
        colorPickerRef={colorPickerRef}
        buttonRef={buttonRef}
      />

      <BubbleSizeControls bubbleInfo={bubbleInfo} onChange={onChange} isGenerating={isGenerating} />

      {hasValidSelection && selectionRange ? (
        <BubbleControlsRangeText
          textColorPickerRef={textColorPickerRef}
          isGenerating={isGenerating}
          textColorPickerVisible={textColorPickerVisible}
          handleChangeColorPick={handleChangeColorPick}
          setTextColorPickerVisible={setTextColorPickerVisible}
          handleChangeFontFamilyPick={handleChangeFontFamilyPick}
          handleChangeFontWeightPick={handleChangeFontWeightPick}
          handleChangeFontSizePick={handleChangeFontSizePick}
          handleChangeFontStylePick={handleChangeFontStylePick}
          aiWebtoonStory={aiWebtoonStory}
          bubbleInfo={bubbleInfo}
          styleRangeSelected={styleRangeSelected}
          selectionRange={selectionRange}
        />
      ) : (
        <BubbleControlsAllText
          bubbleInfo={bubbleInfo}
          isGenerating={isGenerating}
          fontStyle={fontStyle}
          handleFontStyle={handleFontStyle}
          textColorPickerVisible={textColorPickerVisible}
          color={color}
          setColor={setColor}
          handleChangeColorPick={handleChangeColorPick}
          textColorPickerRef={textColorPickerRef}
          setTextColorPickerVisible={setTextColorPickerVisible}
          hasValidSelection={hasValidSelection}
          onChange={onChange}
        />
      )}
      <div className="">
        <Button
          className="btn btn-primary px-6 py-2 rounded-lg"
          onClick={() => onDelete(indexBubble)}
          disabled={isGenerating}
        >
          Delete Dialogue bubble
        </Button>
      </div>
    </div>
  );
};

export default FormBubble;
