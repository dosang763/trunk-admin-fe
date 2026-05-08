import { IText } from "@/app/API/AIChapterService2.type";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import PickColorTextIcon from "@/app/components/icons/PickCorlorTextIcon";
import { FONT_FAMILY, FONTS } from "@/app/constants/font";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import {
  fontSizes,
  getFontStyles,
  resizeTextareaByContent,
  stylesColorPicker,
} from "@/app/utils/utils";
import React, { useEffect, useRef, useState } from "react";
import { SketchPicker } from "react-color";

interface FormTextProps {
  index?: number;
  text?: IText;
  isGenerating: boolean;
  onChange: (b: Partial<IText>) => void;
  onDelete: (idx: number) => void;
}

const FormText: React.FC<FormTextProps> = ({ index, text, isGenerating, onChange, onDelete }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [textColorPickerVisible, setTextColorPickerVisible] = useState(false);
  const [selectedFontColor, setSelectedFontColor] = useState(text?.fontColor || "rgb(71, 34, 3)");
  const textColorPickerRef = useRef<HTMLDivElement>(null);

  useOutsideClick({
    ref: textColorPickerRef,
    handler: () => setTextColorPickerVisible(false),
  });

  useEffect(() => {
    // resize textarea when component is mounted
    if (textareaRef.current) {
      resizeTextareaByContent(textareaRef.current);
    }
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 relative">
        <div className="flex flex-col gap-2">
          <div className="font-bold">Content</div>
          <textarea
            ref={textareaRef}
            placeholder="Text"
            className="border rounded w-full p-2 overflow-hidden max-h-[256px]"
            onChange={(event) => {
              onChange({
                text: event.target.value,
                zIndex: index,
              });
    resizeTextareaByContent(event.target); // Optimize performance
            }}
            value={text?.text}
            disabled={isGenerating}
          />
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
              onChange={(color) => {
                const rgbaFontColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
                setSelectedFontColor(rgbaFontColor);
                onChange({
                  fontColor: rgbaFontColor,
                  zIndex: index,
                });
              }}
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
              onChange={(v: any) =>
                onChange({
                  fontFamily: v.toString(),
                  fontWeight: FONT_FAMILY?.[
                    v.toString() as keyof typeof FONT_FAMILY
                    // eslint-disable-next-line no-prototype-builtins
                  ]?.hasOwnProperty("regular")
                    ? "regular"
                    : "medium",
                  zIndex: index,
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
              defaultValue={String(text?.fontWeight)}
              placeholder="Font style"
              options={getFontStyles(text?.fontFamily ?? "")}
              onChange={(v: any) =>
                onChange({
                  fontWeight: v.toString() as any,
                  zIndex: index,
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
              defaultValue={String(text?.fontSize)}
              placeholder="Font size"
              options={fontSizes}
              onChange={(v: any) =>
                onChange({
                  fontSize: Number(v),
                  zIndex: index,
                })
              }
              customClassName="text-[14px] w-[60px] !h-[30px]"
              disabled={isGenerating}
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
