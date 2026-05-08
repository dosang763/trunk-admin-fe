import classNames from "classnames";
import React, { memo } from "react";
import { BubbleDetail } from "../Bubbles3";
import { getFontFamilyAndWeight } from "./bubbleUtils";

// Memoized BubbleContent component to prevent unnecessary re-renders
const BubbleContent = memo(
  ({
    content,
    fontFamily,
    fontWeight,
    fontSize,
    fontStyle,
    color,
    contentJson,
  }: {
    content: string;
    fontFamily: string;
    fontWeight: string;
    fontSize: number;
    fontStyle: string;
    color?: string;
    contentJson?: string;
  }) => (
    <div
      className="dialogue-content customer-speec-content"
      style={{
        fontFamily,
        fontWeight,
        fontSize: `${fontSize}px`,
        fontStyle: !contentJson && fontStyle === "italic" ? "italic" : "normal",
        whiteSpace: "pre-wrap",
        color: color ?? "#472203",
      }}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  )
);

BubbleContent.displayName = "BubbleContent";

// Main BubblePattern component
const BubblePattern: React.FC<BubblePatternProps> = memo(
  ({ idx, isEditing, bubbleRef, bubbleItem, scale }) => {
    const fontStyles = getFontFamilyAndWeight({
      fontFamily: bubbleItem.fontFamily,
      fontWeight: bubbleItem.fontWeight ?? "regular",
    });

    return (
      <div
        id={idBubble(idx)}
        className={classNames("dialogue is-bubble-pattern", {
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
          ...(bubbleItem?.bubbleWidth !== "auto" &&
            bubbleItem?.bubbleHeight !== "auto" && {
              width: `${bubbleItem.bubbleWidth * scale}px`,
              height: `${bubbleItem.bubbleHeight * scale}px`,
            }),
        }}
        data-left="0"
        data-top="0"
      >
        <BubbleContent
          content={bubbleItem.content}
          fontFamily={fontStyles.fontFamily}
          fontWeight={fontStyles.fontWeight}
          fontSize={bubbleItem?.fontSize * scale}
          fontStyle={bubbleItem?.fontStyle || "normal"}
          color={bubbleItem.bubbleFontColor}
          contentJson={bubbleItem.contentJson}
        />
      </div>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.idx === nextProps.idx &&
      prevProps.isEditing === nextProps.isEditing &&
      prevProps.scale === nextProps.scale &&
      prevProps.bubbleItem === nextProps.bubbleItem // Reference equality check
    );
  }
);

BubblePattern.displayName = "BubblePattern";

// Helper functions
const idBubble = (index: number) => `bubble-${index}`;

export default BubblePattern;

interface BubblePatternProps {
  idx: number;
  isEditing: boolean;
  bubbleRef: React.MutableRefObject<HTMLDivElement[]>;
  bubbleItem: BubbleDetail;
  scale: number;
}
