import { IText3 } from "@/app/API/AIChapterService3.type";
import AlignCenterIcon from "@/app/components/icons/AlignCenterIcon";
import AlignLeftIcon from "@/app/components/icons/AlignLeftIcon";
import AlignRightIcon from "@/app/components/icons/AlignRightIcon";
import { FONT_FAMILY, FONTS, fontWeightMap } from "@/app/constants/font";
import {
  fontSizes,
  getFontFamilyKey,
  getFontStyles,
  getFontWeightKey,
  getFontWeightName,
} from "@/app/utils/utils";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getSelectionStyleValueForProperty, $patchStyleText } from "@lexical/selection";
import classNames from "classnames";
import {
  $getSelection,
  $isRangeSelection,
  $setSelection,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
} from "lexical";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type FontFamilyKey = keyof typeof FONT_FAMILY;

const alignmentOptions = [
  { value: "left", label: <AlignLeftIcon /> },
  { value: "center", label: <AlignCenterIcon /> },
  { value: "right", label: <AlignRightIcon /> },
] as const;

interface SelectOption {
  value: string;
  label: string;
  style?: React.CSSProperties;
}

interface ToolbarPluginProps {
  textForm: IText3;
  isGenerating: boolean;
}

interface CustomSelectProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable Select Component
 */
const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  className = "",
}) => (
  <div className="flex flex-row items-center gap-3">
    <label htmlFor={id} className="whitespace-nowrap text-[14px]">
      {label}:
    </label>
    <select
      id={id}
      className={`relative px-4 flex items-center selectBox cursor-pointer min-w-[110px] bg-white border-[2px] border-solid border-[#171717]/20 rounded-xl hover:border-[#171717]/30 transition-all ease-in-out duration-300 text-[14px] !h-[30px] ${className}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} style={option.style}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

export default function ToolbarPluginText({
  textForm,
  isGenerating,
}: ToolbarPluginProps): React.ReactElement {
  const [editor] = useLexicalComposerContext();
  const [isItalic, setIsItalic] = useState<boolean>(textForm.fontStyle === "italic" ? true : false);
  const [fontSize, setFontSize] = useState<string>(`${textForm.fontSize}px`);
  const [fontFamily, setFontFamily] = useState<FontFamilyKey>(textForm.fontFamily as FontFamilyKey);
  const [color, setColor] = useState<string>(textForm.fontColor?.toString() || "#000000");
  const [fontWeight, setFontWeight] = useState<string>(
    getFontWeightName(Number(textForm.fontWeight))
  );
  const [textAlign, setTextAlign] = useState<string>(textForm.textAlign || "left");

  useEffect(() => {
    setIsItalic(textForm.fontStyle === "italic" ? true : false);
    setFontSize(`${textForm.fontSize}px`);
    setFontFamily(textForm.fontFamily as FontFamilyKey);
    setColor(textForm.fontColor?.toString() || "#000000");
    setFontWeight(getFontWeightName(Number(textForm.fontWeight)));
    setTextAlign(textForm.textAlign || "left");
  }, [textForm]);
  const lastSelectionRef = useRef<ReturnType<typeof $getSelection> | null>(null);

  const optionsFontStyle = useMemo(() => getFontStyles(fontFamily), [fontFamily]);

  const applyStyle = useCallback(
    (style: Record<string, string>) => {
      editor.update(() => {
        try {
          let selection = $getSelection();

          // If no current selection but we have a previous one, try to restore it
          if ((!selection || !$isRangeSelection(selection)) && lastSelectionRef.current) {
            selection = lastSelectionRef.current.clone();
            $setSelection(selection);
          }

          // Verify we have a valid selection
          if (!$isRangeSelection(selection)) {
            return;
          }

          // Verify the nodes in the selection still exist
          const anchorNode = selection.anchor.getNode();
          const focusNode = selection.focus.getNode();
          if (!anchorNode || !focusNode) {
            return;
          }

          $patchStyleText(selection, style);
        } catch (error) {
          console.error("Error applying style:", error);
        }
      });
    },
    [editor]
  );

  // In your useEffect for syncing editor state:
  useEffect(() => {
    const unregister = editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        try {
          const selection = $getSelection();
          if (!$isRangeSelection(selection)) {
            return;
          }

          // Store the selection first
          lastSelectionRef.current = selection.clone();

          // Then read the styles
          setIsItalic(selection.hasFormat("italic"));
          setFontSize($getSelectionStyleValueForProperty(selection, "font-size", "18px"));
          setColor($getSelectionStyleValueForProperty(selection, "color", "#000000"));

          const actualFontName = $getSelectionStyleValueForProperty(selection, "font-family", "");
          const actualWeightValue = $getSelectionStyleValueForProperty(
            selection,
            "font-weight",
            ""
          );

          setFontFamily(getFontFamilyKey(actualFontName) as FontFamilyKey);
          setFontWeight(getFontWeightKey(actualWeightValue));

          const anchorNode = selection.anchor.getNode();
          const elementDOM = editor.getElementByKey(anchorNode.getKey());
          const computedAlign = elementDOM?.parentElement?.style.textAlign || "left";

          setTextAlign(computedAlign);
        } catch (error) {
          console.error("Error syncing editor state:", error);
        }
      });
    });
    return () => unregister();
  }, [editor]);

  const handleChangeFontFamilyPick = useCallback(
    (value: FontFamilyKey) => {
      const fontFamilyData = FONT_FAMILY[value];
      const availableWeights = fontFamilyData ? Object.keys(fontFamilyData) : [];
      const defaultWeight = availableWeights.includes("regular")
        ? "regular"
        : availableWeights[0] || "regular";
      const fontFamilyValue =
        fontFamilyData?.[defaultWeight as keyof typeof fontFamilyData] || value;
      const fontWeightValue = fontWeightMap[defaultWeight]?.toString() || "400";

      applyStyle({
        "font-family": fontFamilyValue,
        "font-weight": fontWeightValue,
      });
      setFontFamily(value);
      setFontWeight(fontWeightValue);
    },
    [applyStyle]
  );

  const handleChangeFontStylePick = useCallback(
    (weightKey: string) => {
      const fontData = FONT_FAMILY[fontFamily];
      const availableWeights = fontData ? Object.keys(fontData) : [];
      const actualWeightKey = availableWeights.includes(weightKey)
        ? weightKey
        : availableWeights.includes("regular")
        ? "regular"
        : availableWeights[0] || "regular";
      const actualFontName = fontData?.[actualWeightKey as keyof typeof fontData] || fontFamily;
      const weightValue = fontWeightMap[actualWeightKey]?.toString() || "400";

      applyStyle({
        "font-family": actualFontName,
        "font-weight": weightValue,
      });
      setFontWeight(weightValue);
    },
    [applyStyle, fontFamily]
  );

  const handleTextAlignChange = useCallback(
    (align: string) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
    // Use FORMAT_ELEMENT_COMMAND for alignment
          switch (align) {
            case "left":
              editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "left");
              break;
            case "center":
              editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "center");
              break;
            case "right":
              editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "right");
              break;
            case "justify":
              editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "justify");
              break;
            default:
              editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "left");
          }
        }
      });
      setTextAlign(align);
    },
    [editor]
  );

  // Prepare select options
  const fontFamilyOptions = useMemo(
    () =>
      [...FONTS]
        .sort((a, b) => a.label.localeCompare(b.label))
        .map((font) => ({
          value: font.value,
          label: font.label,
          style: { fontFamily: font.style.fontFamily },
        })),
    []
  );

  const fontSizeOptions = useMemo(
    () =>
      fontSizes.map((size) => ({
        value: `${size.value}px`,
        label: `${size.value}px`,
      })),
    []
  );

  const fontStyleOptions = useMemo(
    () =>
      optionsFontStyle.map((style) => ({
        value: style.value,
        label: style.label,
      })),
    [optionsFontStyle]
  );

  return (
    <div className="flex gap-2 mb-4 flex-col">
      {/* Italic + Color Controls */}
      <div className="flex flex-row items-center gap-2">
        <button
          type="button"
          onClick={() => {
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic");
          }}
          className={classNames(
            "cursor-pointer w-[24px] flex items-center justify-center italic text-[14px] border rounded-[4px] font-serif select-none",
            isItalic ? "text-white bg-gray-500" : "text-gray-500 bg-gray-200"
          )}
          aria-label="Toggle italic"
          disabled={isGenerating}
        >
          I
        </button>
        <input
          type="color"
          className="w-[50px] h-[27px] p-0 border"
          value={color}
          onChange={(e) => applyStyle({ color: e.target.value })}
          aria-label="Text color"
          disabled={isGenerating}
        />

        <div className="flex flex-row items-center gap-3">
          <div className="flex gap-2">
            {alignmentOptions.map((option) => (
              <button
                key={option.value}
                className={classNames("w-8 h-8 flex items-center justify-center rounded border", {
                  "bg-gray-200 border-gray-400": textAlign === option.value,
                  "border-gray-200 hover:bg-gray-100": textAlign !== option.value,
                })}
                onClick={() => handleTextAlignChange(option.value)}
                disabled={isGenerating}
                title={`Align ${option.value}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Select Components */}
      <CustomSelect
        id="font-family-select"
        label="Font family"
        value={fontFamily}
        options={fontFamilyOptions}
        onChange={(value) => handleChangeFontFamilyPick(value as FontFamilyKey)}
        disabled={isGenerating}
      />

      <CustomSelect
        id="font-weight-select"
        label="Font style"
        value={fontWeight}
        options={fontStyleOptions}
        onChange={handleChangeFontStylePick}
        disabled={!optionsFontStyle.length || isGenerating}
      />

      <CustomSelect
        id="font-size-select"
        label="Font size"
        value={fontSize}
        options={fontSizeOptions}
        onChange={(value) => applyStyle({ "font-size": value })}
        disabled={isGenerating}
      />
    </div>
  );
}
