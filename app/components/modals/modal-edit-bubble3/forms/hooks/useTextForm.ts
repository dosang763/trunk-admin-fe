import { IText3 } from "@/app/API/AIChapterService3.type";
import { FONT_FAMILY } from "@/app/constants/font";
import { getFontStyles, resizeTextareaByContent } from "@/app/utils/utils";
import { debounce } from "lodash";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TFragment, TStyleRangeSelected } from "./useBubbleForm";

export const useTextForm = (
  initialText: IText3 | undefined,
  index: number | undefined,
  onChange: (b: Partial<IText3>) => void
) => {
  const RefContentTextArea = useRef<HTMLTextAreaElement>(null);
  const textColorPickerRef = useRef<HTMLDivElement>(null);

  const [textColorPickerVisible, setTextColorPickerVisible] = useState(false);
  const [selectedFontColor, setSelectedFontColor] = useState(
    initialText?.fontColor || "rgb(71, 34, 3)"
  );
  const [innerContentText, setInnerContentText] = useState(initialText?.text || "");
  const [fontStyle, setFontStyle] = useState<string>(initialText?.fontStyle ?? "");

  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const [styleRangeSelected, setStyleRangeSelected] = useState<TStyleRangeSelected>(null);
  const [fragments, setFragments] = useState<TFragment[]>([]);

  // Update states when initialText changes
  useEffect(() => {
    setInnerContentText(initialText?.text || "");
  }, [initialText?.text]);

  useEffect(() => {
    setFontStyle(initialText?.fontStyle || "");
  }, [initialText?.fontStyle]);

  useEffect(() => {
    if (RefContentTextArea.current) {
      resizeTextareaByContent(RefContentTextArea.current);
    }
  }, [RefContentTextArea, innerContentText]);

  // Debounced onChange handler
  const debouncedOnChange = useMemo(
    () =>
      debounce((value: string) => {
        onChange({
          text: value,
          zIndex: index,
        });
      }, 300),
    [onChange, index]
  );

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedOnChange.cancel();
    };
  }, [debouncedOnChange]);

  const handleTextChange = (value: string) => {
    setInnerContentText(value);
    debouncedOnChange(value);
  };

  const handleFontStyle = () => {
    const newStyle = initialText?.fontStyle === "italic" ? "normal" : "italic";
    setFontStyle(newStyle);
    onChange({
      fontStyle: newStyle,
      zIndex: index,
    });
  };

  const handleColorChange = (color: any) => {
    const rgbaFontColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
    setSelectedFontColor(rgbaFontColor);
    onChange({
      fontColor: rgbaFontColor,
      zIndex: index,
    });
  };

  const handleAlignmentChange = (alignValue: "left" | "center" | "right") => {
    onChange({
      textAlign: alignValue,
      zIndex: index,
    });
  };

  const handleFontFamilyChange = useMemo(
    () =>
      debounce((fontFamily: string) => {
        onChange({
          fontFamily,
          fontWeight: Object.prototype.hasOwnProperty.call(
            FONT_FAMILY?.[fontFamily as keyof typeof FONT_FAMILY] ?? {},
            "regular"
          )
            ? "regular"
            : "medium",
          zIndex: index,
        });
      }, 100),
    [index, onChange]
  );

  const handleFontWeightChange = useMemo(
    () =>
      debounce((fontWeight: string) => {
        onChange({
          fontWeight: fontWeight as any,
          zIndex: index,
        });
      }, 100),
    [index, onChange]
  );

  const handleFontSizeChange = useMemo(
    () =>
      debounce((fontSize: string) => {
        onChange({
          fontSize: Number(fontSize),
          zIndex: index,
        });
      }, 100),
    [index, onChange]
  );

  const addHighlightFragmentContentText = useCallback(
    (ev: React.SyntheticEvent<HTMLTextAreaElement>) => {
      const { selectionStart: from, selectionEnd: to } = ev.target as HTMLTextAreaElement;
      setSelectionRange({ start: from, end: to });

      if (from === to) {
        setStyleRangeSelected(null);
        return;
      }

      const existingFragment = fragments.find((f) => f.from <= from && to <= f.to);

      const newFragment: TFragment = {
        from,
        to,
        ...Object.fromEntries(
          Object.entries({
            color: existingFragment?.color,
            fontSize: existingFragment?.fontSize,
            fontFamily: existingFragment?.fontFamily,
            fontWeight: existingFragment?.fontWeight,
            fontStyle: existingFragment?.fontStyle,
          }).filter(([_, value]) => value !== undefined)
        ),
      };

      setStyleRangeSelected(newFragment);

      const fragment: TFragment = {
        from,
        to,
        color: "",
      };
      const newFragments = [...fragments].filter((f) => {
        return f.from < fragment.from || fragment.to < f.to;
      });

      const includedFragmentIndex = newFragments.findIndex((f) => {
        return f.from <= fragment.from && fragment.to <= f.to;
      });

      if (includedFragmentIndex !== -1) {
        const includeFragment = newFragments[includedFragmentIndex];

        const insertFragments = [
          {
            from: includeFragment.from,
            to: fragment.from,
            color: includeFragment.color,
          },
          {
            from: fragment.to,
            to: includeFragment.to,
            color: includeFragment.color,
          },
        ];

        newFragments.splice(includedFragmentIndex, 1, ...insertFragments);
      } else {
        newFragments.forEach((f) => {
          const isIntersect =
            (f.from <= fragment.to && fragment.to <= f.to) ||
            (f.from <= fragment.from && fragment.from <= f.to);

          if (isIntersect) {
            const isIntersectedFragmentBehind = fragment.from < f.from;

            if (isIntersectedFragmentBehind) {
              f.from = fragment.to;
            } else {
              f.to = fragment.from;
            }
          }
        });
      }

      newFragments.push(fragment);

      setFragments(newFragments);
    },
    [fragments]
  );

  return {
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
    getFontStyles: () => getFontStyles(initialText?.fontFamily ?? ""),
    selectionRange,

    addHighlightFragmentContentText,
  };
};
