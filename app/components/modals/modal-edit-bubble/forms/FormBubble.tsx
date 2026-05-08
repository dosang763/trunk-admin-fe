import { Characters2 } from "@/app/API/AIChapterService2.type";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import ColorPickerIcon from "@/app/components/icons/ColorPickerIcon";
import PickColorTextIcon from "@/app/components/icons/PickCorlorTextIcon";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import {
  fontSizes,
  getFontStyles,
  resizeTextareaByContent,
  stylesColorPicker,
} from "@/app/utils/utils";
import classNames from "classnames";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { SketchPicker } from "react-color";
import { FONT_FAMILY, FONTS } from "../../../../constants/font";
import { BubbleDetail } from "../Bubbles";
import SelectBoxWithGrid from "../SelectBubble";

interface FormBubbleProps {
  bubbles: (BubbleDetail | undefined)[];
  indexBubble: number;
  isGenerating: boolean;
  charactersInFrame: Characters2[];
  onChange: (value: Partial<BubbleDetail>) => void;
  onDelete: () => void;
}

const FormBubble: React.FC<FormBubbleProps> = ({
  bubbles,
  indexBubble,
  isGenerating,
  charactersInFrame,
  onChange,
  onDelete,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [selectedColor, setSelectedColor] = useState(
    bubbles[indexBubble]?.bubbleBackgroundColor || "rgba(0, 0, 0, 1)" // Hỗ trợ RGBA
  );
  const [selectedFontColor, setSelectedFontColor] = useState(
    bubbles[indexBubble]?.bubbleFontColor || "rgb(71, 34, 3)"
  );
  const [activeTab, setActiveTab] = useState<"fill" | "stroke">("fill");
  const [textColorPickerVisible, setTextColorPickerVisible] = useState(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const textColorPickerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useOutsideClick({
    ref: [colorPickerRef, buttonRef],
    handler: () => setColorPickerVisible(false),
  });

  useOutsideClick({
    ref: textColorPickerRef,
    handler: () => setTextColorPickerVisible(false),
  });
  const handleColorChange = (color: any) => {
    const rgbaColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
    setSelectedColor(rgbaColor);
    onChange({ bubbleBackgroundColor: rgbaColor });
  };
  const handleStrokeColorChange = (color: any) => {
    const rgbaColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
    onChange({ bubbleBorderColor: rgbaColor });
  };
  const handleFontColorChange = (color: any) => {
    const rgbaFontColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
    setSelectedFontColor(rgbaFontColor);
    onChange({ bubbleFontColor: rgbaFontColor });
  };
  const optionCharacter = useMemo(() => {
    return [
      { label: "None", value: "none" },
      ...charactersInFrame.map((char) => ({
        label: char.character ?? "",
        value: char.uuid ?? "",
      })),
    ];
  }, [charactersInFrame]);

  useEffect(() => {
    // resize textarea when component is mounted
    if (textareaRef.current) {
      resizeTextareaByContent(textareaRef.current);
    }
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <div className="font-bold">Speaker</div>
        <SelectBox
          customClassName="text-[14px] max-w-[200px] min-w-[130px] !border-[1px]"
          placeholder="Select Speaker"
          options={optionCharacter}
          defaultValue={
            bubbles[indexBubble]?.characterUuid === null ||
            bubbles[indexBubble]?.characterUuid === ""
              ? "none"
              : bubbles[indexBubble]?.characterUuid
          }
          onChange={(value: any) =>
            onChange({
              characterUuid: (value === "none" ? "" : value).toString(),
            })
          }
          disabled={isGenerating}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="font-bold">Dialogue Context</div>
        <textarea
          ref={textareaRef}
          className="border rounded w-full p-2 overflow-hidden max-h-[256px]"
          onChange={(event) => {
            onChange({
              content: event.target.value,
            });
    resizeTextareaByContent(event.target); // Optimize performance
          }}
          defaultValue={bubbles[indexBubble]?.content}
          disabled={isGenerating}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="font-bold">Bubble Type</div>
        <SelectBoxWithGrid
          value={bubbles[indexBubble]?.bubbleType ?? ""}
          onChange={(v: any) =>
            onChange({
              bubbleType: v.toString(),
            })
          }
          disabled={isGenerating}
        />
      </div>
      <div className="flex flex-row gap-2 relative">
        <div className="font-bold">Bubble Color</div>
        <Button onClick={() => setColorPickerVisible(!colorPickerVisible)}>
          <ColorPickerIcon />
        </Button>
        {colorPickerVisible && (
          <div
            style={{ position: "absolute", zIndex: 10, top: "30px" }}
            className="flex flex-col gap-2 bg-white p-2 rounded-lg border border-gray-200"
            ref={colorPickerRef}
          >
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab("fill")}
                className={classNames(
                  "px-4",
                  activeTab === "fill" ? "border-b-2 border-b-[#0F69E1]" : ""
                )}
              >
                Fill
              </button>
              <button
                onClick={() => setActiveTab("stroke")}
                className={classNames(
                  "px-4",
                  activeTab === "stroke" ? "border-b-2 border-b-[#0F69E1]" : ""
                )}
              >
                Stroke
              </button>
            </div>

            {activeTab === "fill" ? (
              <SketchPicker
                color={selectedColor}
                onChange={handleColorChange}
                disableAlpha={false}
                styles={stylesColorPicker}
              />
            ) : (
              <SketchPicker
                color={bubbles[indexBubble]?.bubbleBorderColor}
                styles={stylesColorPicker}
                onChange={handleStrokeColorChange}
                disableAlpha={false}
              />
            )}
          </div>
        )}
      </div>
      <div className="flex">
        <div className="flex items-center gap-2">
          <div className="font-bold">Bubble Size</div>
          <SelectBox
            options={[
              { label: "Auto", value: "auto" },
              { label: "Custom", value: "custom" },
            ]}
            defaultValue={bubbles[indexBubble]?.bubbleWidth === "auto" ? "auto" : "custom"}
            onChange={(value) => {
              if (value === "auto") {
                onChange({
                  bubbleWidth: "auto",
                  bubbleHeight: "auto",
                });
              } else if (
                bubbles[indexBubble]?.bubbleWidth === "auto" &&
                bubbles[indexBubble]?.bubbleHeight === "auto"
              ) {
                onChange({
                  bubbleWidth: undefined,
                  bubbleHeight: undefined,
                });
              }
            }}
            customClassName="text-[14px] w-[63px] !h-[30px] !border-[1px]"
            disabled={isGenerating}
          />
        </div>

        <div className="flex items-center gap-2 ml-4">
          <span>W:</span>
          <input
            type="number"
            className="w-12 border rounded px-2 py-1"
            value={
              bubbles[indexBubble]?.bubbleWidth === "auto" ? "" : bubbles[indexBubble]?.bubbleWidth
            }
            onChange={(e) => {
              onChange({
                bubbleWidth: e.target.value ? Number(e.target.value) : undefined,
              });
            }}
            min={1}
            disabled={bubbles[indexBubble]?.bubbleWidth === "auto" || isGenerating}
          />
          <span>H:</span>
          <input
            type="number"
            className="w-12 border rounded px-2 py-1"
            value={
              bubbles[indexBubble]?.bubbleHeight === "auto"
                ? ""
                : bubbles[indexBubble]?.bubbleHeight
            }
            onChange={(e) => {
              onChange({
                bubbleHeight: e.target.value ? Number(e.target.value) : undefined,
              });
            }}
            min={1}
            disabled={bubbles[indexBubble]?.bubbleHeight === "auto" || isGenerating}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 relative">
        <div className="flex flex-row items-center gap-2">
          <div className="font-bold">Dialogue Text</div>
          <div
            onClick={() => {
              onChange({
                fontStyle: bubbles[indexBubble]?.fontStyle === "italic" ? "normal" : "italic",
              });
            }}
            className={classNames(
              "cursor-pointer w-[24px] flex items-center justify-center italic text-[14px] border rounded-[4px] font-serif select-none",
              bubbles[indexBubble]?.fontStyle === "italic"
                ? "text-white bg-gray-500"
                : "text-gray-500 bg-gray-200"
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
          {textColorPickerVisible && (
            <div
              style={{ position: "absolute", zIndex: 10, top: "30px" }}
              className="flex flex-col gap-2 bg-white p-2 rounded-lg border border-gray-200"
              ref={textColorPickerRef}
            >
              <SketchPicker
                color={selectedFontColor}
                onChange={handleFontColorChange}
                disableAlpha={false}
                styles={stylesColorPicker}
              />
            </div>
          )}
        </div>
        {/* Font family */}
        <div className="flex flex-row items-center gap-3">
          <div className="whitespace-nowrap text-[14px]">Font family:</div>
          <div>
            <SelectBox
              defaultValue={bubbles[indexBubble]?.fontFamily}
              options={FONTS}
              onChange={(v: any) =>
                onChange({
                  fontFamily: v.toString(),
                  fontWeight: FONT_FAMILY?.[
                    v.toString() as keyof typeof FONT_FAMILY
                    // eslint-disable-next-line no-prototype-builtins
                  ]?.hasOwnProperty("regular")
                    ? "regular"
                    : "medium",
                })
              }
              customClassName="text-[14px] w-[250px] !h-[30px]"
              disabled={isGenerating}
            />
          </div>
        </div>
        {/* Font style */}
        <div className="flex flex-row items-center gap-3">
          <div className="whitespace-nowrap text-[14px]">Font style:</div>
          <div>
            <SelectBox
              defaultValue={String(bubbles[indexBubble]?.fontWeight)}
              placeholder="Font style"
              options={getFontStyles(bubbles[indexBubble]?.fontFamily ?? "")}
              onChange={(v: any) =>
                onChange({
                  fontWeight: v.toString() as BubbleDetail["fontWeight"],
                })
              }
              customClassName="text-[14px] w-[100px] !h-[30px]"
              disabled={isGenerating}
            />
          </div>
        </div>
        {/* Font size */}
        <div className="flex flex-row items-center gap-3">
          <div className="whitespace-nowrap text-[14px]">Font size:</div>
          <div>
            <SelectBox
              defaultValue={String(bubbles[indexBubble]?.fontSize)}
              placeholder="Font size"
              options={fontSizes}
              onChange={(v: any) =>
                onChange({
                  fontSize: Number(v),
                })
              }
              customClassName="text-[14px] w-[60px] !h-[30px]"
              disabled={isGenerating}
            />
          </div>
        </div>
      </div>
      <div className="">
        <Button
          className="btn btn-primary px-6 py-2 rounded-lg"
          onClick={onDelete}
          disabled={isGenerating}
        >
          Delete Dialogue bubble
        </Button>
      </div>
    </div>
  );
};

export default FormBubble;
