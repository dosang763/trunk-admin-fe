import { FONT_FAMILY } from "@/app/constants/font";
import classNames from "classnames";
import React from "react";
import { BubbleDetail } from "../Bubbles";

const BubbleContent = React.memo(
  ({
    content,
    fontStyle,
    fontSize,
    color,
    fontFamily,
    fontWeight,
  }: {
    content: string;
    fontStyle: string;
    fontSize: number;
    color?: string;
    fontFamily: string;
    fontWeight: string;
  }) => {
    return (
      <div
        className="dialogue-content"
        style={{
          fontFamily,
          fontWeight,
          fontSize: `${fontSize}px`,
          fontStyle: fontStyle === "italic" ? "italic" : "normal",
          whiteSpace: "pre-wrap",
          color: color ?? "#472203",
        }}
      >
        {content}
      </div>
    );
  }
);

BubbleContent.displayName = "BubbleContent";

const BubblePattern: React.FC<BubblePatternProps> = ({
  idx,
  isEditing,
  bubbleRef,
  bubbleItem,
  scale,
}) => {
  const fontStyles = getFontFamilyAndWeight(bubbleItem);

  return (
    <div
      id={idBubble(idx)}
      className={classNames("dialogue", {
        "cursor-move": isEditing,
        "cursor-default": !isEditing,
      })}
      ref={(r) => {
        if (!r) return;
        bubbleRef.current[idx] = r;
      }}
      style={{
        left: `${bubbleItem.x * 100}%`,
        top: `${bubbleItem.y * 100}%`,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        minWidth: `${50 * scale}px`,
        ...(bubbleItem?.bubbleWidth !== "auto" && bubbleItem?.bubbleHeight !== "auto"
          ? {
              width: `${bubbleItem.bubbleWidth * scale}px`,
              height: `${bubbleItem.bubbleHeight * scale}px`,
            }
          : {}),
      }}
      data-left="0"
      data-top="0"
    >
      <BubbleContent
        content={bubbleItem.content}
        fontStyle={bubbleItem?.fontStyle || "normal"}
        fontSize={(bubbleItem?.fontSize || 14) * scale}
        color={bubbleItem?.bubbleFontColor}
        fontFamily={fontStyles.fontFamily}
        fontWeight={fontStyles.fontWeight}
      />
    </div>
  );
};

export default React.memo(BubblePattern, (prevProps, nextProps) => {
  return (
    prevProps.idx === nextProps.idx &&
    prevProps.isEditing === nextProps.isEditing &&
    prevProps.scale === nextProps.scale &&
    prevProps.bubbleItem.x === nextProps.bubbleItem.x &&
    prevProps.bubbleItem.y === nextProps.bubbleItem.y &&
    prevProps.bubbleItem.content === nextProps.bubbleItem.content &&
    prevProps.bubbleItem.fontStyle === nextProps.bubbleItem.fontStyle &&
    prevProps.bubbleItem.fontSize === nextProps.bubbleItem.fontSize &&
    prevProps.bubbleItem.bubbleFontColor === nextProps.bubbleItem.bubbleFontColor &&
    prevProps.bubbleItem.fontFamily === nextProps.bubbleItem.fontFamily &&
    prevProps.bubbleItem.fontWeight === nextProps.bubbleItem.fontWeight &&
    prevProps.bubbleItem.bubbleWidth === nextProps.bubbleItem.bubbleWidth &&
    prevProps.bubbleItem.bubbleHeight === nextProps.bubbleItem.bubbleHeight
  );
});

interface BubblePatternProps {
  idx: number;
  isEditing: boolean;
  bubbleRef: React.MutableRefObject<HTMLDivElement[]>;
  bubbleItem: BubbleDetail;
  scale: number;
}

const idBubble = (index: number) => `bubble-${index}`;

const getFontFamilyAndWeight = (bubbleItem: BubbleDetail) => {
  if (bubbleItem.fontFamily) {
    const fontInfo = FONT_FAMILY[bubbleItem?.fontFamily as keyof typeof FONT_FAMILY];
    const fontValue = fontInfo[bubbleItem?.fontWeight as keyof typeof fontInfo];

    if (isNaN(Number(fontValue))) {
      // fontWeight is string: ...ExtraBold
      return {
        fontFamily: String(fontValue),
        fontWeight: "400",
      };
    } else {
      return {
        fontFamily: bubbleItem?.fontFamily,
        fontWeight: String(fontValue),
      };
    }
  }
  return {
    fontFamily: "Anime Ace",
    fontWeight: "Regular",
  };
};
