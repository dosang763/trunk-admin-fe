// React & Next.js imports
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

// Third-party libraries
import { debounce } from "lodash";

// Types
import { AIWebtoonStory } from "@/app/API/AIChapterService3.type";

// Components
import { BubbleDetail } from "../../Bubbles3";

// Utils
import { Characters2 } from "@/app/API/AIChapterService2.type";
import { getFontWeightName } from "@/app/utils/utils";
import {
  FontWeightKey,
  getFontFamilyAndWeight,
  getOriginalFontFamily,
} from "../../patterns/bubbleUtils";

// Type definitions
export type TFragment = {
  from: number;
  to: number;
  color?: string;
  content?: string;
  fontSize?: number;
  fontWeight?: string;
  fontFamily?: string;
  fontStyle?: string;
};

export type TStyleRangeSelected = TFragment | null;

// Custom hooks
export const useBubbleForm = (
  bubbleInfo: BubbleDetail | undefined,
  onChange: (value: Partial<BubbleDetail>) => void,
  aiWebtoonStory?: AIWebtoonStory
) => {
  // State declarations
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState(bubbleInfo?.bubbleBackgroundColor);
  const [borderdColor, setBorderdColor] = useState(bubbleInfo?.bubbleBorderColor);
  const [fontStyle, setFontStyle] = useState<string>(bubbleInfo?.fontStyle ?? "");
  const [activeTab, setActiveTab] = useState<"fill" | "stroke">("fill");
  const [textColorPickerVisible, setTextColorPickerVisible] = useState(false);
  const [innerContent, setInnerContent] = useState("");
  const [color, setColor] = useState<string>(
    bubbleInfo?.bubbleFontColor || aiWebtoonStory?.dialogueColor || ""
  );
  const [fragments, setFragments] = useState<TFragment[]>([]);
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const [styleRangeSelected, setStyleRangeSelected] = useState<TStyleRangeSelected>(null);

  // Refs
  const rfContent = useRef<HTMLTextAreaElement>(null);

  // Memoized values
  const hasValidSelection = useMemo(
    () => selectionRange !== null && selectionRange.start !== selectionRange.end,
    [selectionRange]
  );

  const normalizedFragments = useMemo(() => {
    if (fragments.length === 0) {
      return [{ from: 0, to: innerContent?.length ?? 0, color: "" }];
    }

    const normalizedFragments: TFragment[] = [...fragments];
    normalizedFragments.sort((a, b) => a.from - b.from);

    let pivot = 0;
    const segments: TFragment[] = [];

    normalizedFragments.forEach((fragment) => {
      if (fragment.from > pivot) {
        segments.push({
          from: pivot,
          to: fragment.from,
          color: "",
          content: innerContent.slice(pivot, fragment.from),
        });
      }

      if (fragment.from < fragment.to) {
        segments.push({
          ...fragment,
          content: innerContent.slice(fragment.from, fragment.to),
        });
      }

      pivot = fragment.to;
    });

    if (pivot < innerContent.length) {
      segments.push({
        from: pivot,
        to: innerContent.length,
        color: "",
        content: innerContent.slice(pivot, innerContent.length),
      });
    }

    return segments;
  }, [innerContent, fragments]);

  // Event handlers
  const handleColorChange = useCallback(
    (color: any) => {
      const rgbaColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
      setBackgroundColor(rgbaColor);
      onChange({ bubbleBackgroundColor: rgbaColor });
    },
    [onChange]
  );

  const handleStrokeColorChange = useCallback(
    (color: any) => {
      const rgbaColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
      setBorderdColor(rgbaColor);
      onChange({ bubbleBorderColor: rgbaColor });
    },
    [onChange]
  );

  const addHighlightFragment = useCallback(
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

  const restoreSelection = useCallback(() => {
    if (rfContent.current && selectionRange) {
      rfContent.current.focus();
      rfContent.current.setSelectionRange(selectionRange.start, selectionRange.end);
    }
  }, [selectionRange]);

  const handleFontStyle = useCallback(() => {
    const newStyle = bubbleInfo?.fontStyle === "italic" ? "normal" : "italic";

    setFontStyle(newStyle);
    onChange({
      fontStyle: newStyle,
    });
  }, [bubbleInfo?.fontStyle, onChange]);

  // Debounced handlers
  const handleChangeColorPick = useMemo(
    () =>
      debounce((value: string) => {
        if (!hasValidSelection) {
          onChange({ bubbleFontColor: value });
        } else {
          setFragments((prev) => {
            if (prev.length === 0) return prev;
            const last = prev[prev.length - 1];
            if (last.color === value) return prev;
            return [...prev.slice(0, -1), { ...last, color: value }];
          });
        }
      }, 100),
    [hasValidSelection, onChange]
  );

  const handleChangeFontSizePick = useMemo(
    () =>
      debounce((value: number) => {
        if (!hasValidSelection) return;
        setFragments((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.fontSize === value) return prev;
          return [...prev.slice(0, -1), { ...last, fontSize: value }];
        });
      }, 100),
    [hasValidSelection]
  );

  const handleChangeFontFamilyPick = useMemo(
    () =>
      debounce((fontFamily: string, fontWeight: string) => {
        if (!hasValidSelection) return;
        const fontStyles = getFontFamilyAndWeight({
          fontFamily,
          fontWeight: getFontWeightName(Number(fontWeight)) as FontWeightKey,
        });
        setFragments((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.fontFamily === fontStyles.fontFamily) return prev;
          return [
            ...prev.slice(0, -1),
            { ...last, fontFamily: fontStyles.fontFamily, fontWeight: fontWeight },
          ];
        });
      }, 100),
    [hasValidSelection]
  );

  const handleChangeFontWeightPick = useMemo(
    () =>
      debounce((fontWeight: string | number) => {
        if (!hasValidSelection) return;
        setFragments((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          if (last.fontWeight === fontWeight) return prev;
          const originalFontFamily = getOriginalFontFamily(last.fontFamily ?? "");
          const fontStyles = getFontFamilyAndWeight({
            fontFamily: originalFontFamily ?? "Anime Ace",
            fontWeight: getFontWeightName(Number(fontWeight)) as FontWeightKey,
          });

          return [
            ...prev.slice(0, -1),
            { ...last, fontFamily: fontStyles.fontFamily, fontWeight: fontWeight.toString() },
          ];
        });
      }, 100),
    [hasValidSelection]
  );

  const handleChangeFontStylePick = useMemo(
    () =>
      debounce(() => {
        if (!hasValidSelection) return;
        setFragments((prev) => {
          if (prev.length === 0) return prev;
          const last = prev[prev.length - 1];
          return [
            ...prev.slice(0, -1),
            { ...last, fontStyle: last.fontStyle === "normal" ? "italic" : "normal" },
          ];
        });
      }, 100),
    [hasValidSelection]
  );

  const debouncedOnChange = useMemo(
    () =>
      debounce((params: { content: string }) => {
        onChange(params);
      }, 100),
    [onChange]
  );

  // Effects
  useLayoutEffect(() => {
    if (normalizedFragments.length === 0) return;

    const buildStyle = (fragment: (typeof normalizedFragments)[number]) => {
      const styles = [];

      if (fragment.color) styles.push(`color: ${fragment.color}`);
      if (fragment.fontSize) styles.push(`font-size: ${fragment.fontSize}px`);
      if (fragment.fontFamily) {
        const fontStyles = getFontFamilyAndWeight({
          fontFamily: fragment.fontFamily,
          fontWeight:
            (getFontWeightName(Number(fragment.fontWeight)) as FontWeightKey) ?? "regular",
        });

        styles.push(`font-family: ${fontStyles.fontFamily}`);
      }
      if (fragment.fontWeight) styles.push(`font-weight: ${fragment.fontWeight}`);
      if (fragment.fontStyle) styles.push(`font-style: ${fragment.fontStyle}`);

      return styles.join("; ");
    };

    let content = "";

    for (const fragment of normalizedFragments) {
      const fragmentText = innerContent.slice(fragment.from, fragment.to);
      const style = buildStyle(fragment);
      content += fragmentText ? `<span style="${style}">${fragmentText}</span>` : "";
    }

    debouncedOnChange({ content });

    return () => {
      debouncedOnChange.cancel();
    };
  }, [debouncedOnChange, innerContent, normalizedFragments]);

  useLayoutEffect(() => {
    const p = document.createElement("p");
    p.innerHTML = bubbleInfo?.content ?? "";

    const fragments: TFragment[] = [];
    let currentIndex = 0;

    Array.from(p.childNodes).forEach((child) => {
      const content = child.textContent ?? "";

      if (child.nodeType === Node.ELEMENT_NODE) {
        const element = child as HTMLElement;
        const style = element.style;
        const fragment: Partial<TFragment> = {
          from: currentIndex,
          to: currentIndex + content.length,
        };

        // Add all available styles to the fragment
        if (style.color) fragment.color = style.color;
        if (style.fontSize) fragment.fontSize = parseFloat(style.fontSize);
        if (style.fontWeight) fragment.fontWeight = style.fontWeight;
        if (style.fontFamily) fragment.fontFamily = style.fontFamily.replace(/^"+|"+$/g, "");
        if (style.fontStyle) fragment.fontStyle = style.fontStyle;

        // Only push if we have at least one style property
        if (Object.keys(fragment).length > 2) {
          // More than just from/to
          fragments.push(fragment as TFragment);
        }
      }

      currentIndex += content.length;
    });

    setFragments(fragments);
    setInnerContent(p.textContent ?? "");
  }, []);

  // Return values
  return {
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
    fragments,
    rfContent,
    handleColorChange,
    handleStrokeColorChange,
    handleFontStyle,
    addHighlightFragment,
    handleChangeColorPick,
    restoreSelection,
    selectionRange,
    styleRangeSelected,
    handleChangeFontSizePick,
    handleChangeFontFamilyPick,
    handleChangeFontWeightPick,
    handleChangeFontStylePick,
    hasValidSelection,
  };
};

export const useCharacterOptions = (charactersInFrame: Characters2[]) => {
  return useMemo(
    () => [
      { label: "None", value: "none" },
      ...charactersInFrame.map((char) => ({
        label: char.character ?? "",
        value: char.uuid ?? "",
      })),
    ],
    [charactersInFrame]
  );
};
