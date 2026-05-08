import { FONT_FAMILY, FONT_STYLE_NAME } from "@/app/constants/font";

export const idBubble = (index: number) => `bubble-${index}`;

export type FontWeightKey = keyof typeof FONT_STYLE_NAME;
type FontDefinition = Record<string, string | number>; // More flexible type for font definitions

export const getFontFamilyAndWeight = (bubbleItem: {
  fontFamily: string;
  fontWeight: FontWeightKey;
}): {
  fontFamily: string;
  fontWeight: FontWeightKey;
  numericWeight: number;
} => {
  const defaults = {
    fontFamily: "Anime Ace",
    fontWeight: "regular" as FontWeightKey,
    numericWeight: 400,
  };

  if (!bubbleItem.fontFamily) return defaults;

  // Type assertion since we know FONT_FAMILY contains these properties
  const fontInfo = FONT_FAMILY[bubbleItem.fontFamily as keyof typeof FONT_FAMILY] as FontDefinition;

  if (!fontInfo) return { ...defaults, fontFamily: bubbleItem.fontFamily };

  // Safe access using type assertion
  const availableWeights = Object.keys(fontInfo) as FontWeightKey[];

  // Check if requested weight exists
  const weightExists = availableWeights.includes(bubbleItem.fontWeight);
  const weightToUse = weightExists
    ? bubbleItem.fontWeight
    : availableWeights.includes("regular")
    ? "regular"
    : availableWeights[0] || "regular";

  const weightValue = fontInfo[weightToUse];

  const numericWeight =
    typeof weightValue === "number"
      ? weightValue
      : typeof weightValue === "string"
      ? 400 // Default if string
      : 400; // Ultimate fallback

  return {
    fontFamily: typeof weightValue === "string" ? weightValue : bubbleItem.fontFamily,
    fontWeight: weightToUse,
    numericWeight,
  };
};

export const getOriginalFontFamily = (fontValue: string): string | null => {
  for (const [fontName, fontWeights] of Object.entries(FONT_FAMILY)) {
    for (const weightValue of Object.values(fontWeights)) {
      if (weightValue === fontValue || fontName === fontValue) {
        return fontName;
      }
    }
  }

  return null;
};
