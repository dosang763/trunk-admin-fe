import classNames from "classnames";
import { Bubble, Comical } from "comicaljs";
import React, { memo, useCallback, useEffect, useRef } from "react";
import { BubbleDetail } from "../Bubbles3";
import { getFontFamilyAndWeight, idBubble } from "./bubbleUtils";
import * as fabric from "fabric";

// Memoized BubbleContent component to prevent unnecessary re-renders
const BubbleContent = memo(
  ({
    content,
    fontFamily,
    fontWeight,
    fontSize,
    fontStyle,
    color,
  }: {
    content: string;
    fontFamily: string;
    fontWeight: string;
    fontSize: number;
    fontStyle: string;
    color?: string;
  }) => (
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
      dangerouslySetInnerHTML={{ __html: content }}
    />
  )
);

BubbleContent.displayName = "BubbleContent";

// Main BubblePattern component
const BubblePattern: React.FC<BubblePatternProps> = memo(
  ({
    idx,
    isEditing,
    // bubbleRef,
    bubbleItem,
    scale,
    parentRef,
    width,
    height,
    bubblesRef,
    selectedTab,
    fabricCanvasRef,
    setSelectedIndex,
  }) => {
    const bubbleElementRef = useRef<HTMLDivElement | null>(null);
    const dragIdRef = useRef<number | null>(null);
    const fontStyles = getFontFamilyAndWeight({
      fontFamily: bubbleItem.fontFamily,
      fontWeight: bubbleItem.fontWeight ?? "regular",
    });
    const { x, y, bubbleWidth, bubbleHeight } = bubbleItem;

    const bubbleStyle: React.CSSProperties = {
      left: `${x * 100}%`,
      top: `${y * 100}%`,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minWidth: `${50 * scale}px`,
      ...(bubbleWidth !== "auto" &&
        bubbleHeight !== "auto" && {
          width: `${bubbleWidth * scale}px`,
          height: `${bubbleHeight * scale}px`,
        }),
    };

    const buildBubble = useCallback(() => {
      if (!bubbleItem) return;
      const ref = bubbleElementRef.current;
      if (!ref || !parentRef.current || selectedTab !== "bubble") return;

      const bubbleObj = new Bubble(ref);
      bubbleObj.setBubbleSpec({
        version: "1.0",
        style: bubbleItem?.bubbleType ?? "speech",
        tails: [
          {
            tipX: bubblesRef.current[idx]?.tail.tipX * width,
            tipY: bubblesRef.current[idx]?.tail.tipY * height,
            midpointX: bubblesRef.current[idx]?.tail.midpointX * width,
            midpointY: bubblesRef.current[idx]?.tail.midpointY * height,
            autoCurve: false,
          },
        ],
        level: 1,
        backgroundColors: [
          bubblesRef.current[idx]?.bubbleBackgroundColor ?? "rgba(255,255,255,0.9)",
        ],
      });

      Comical.startEditing([parentRef.current]);
      Comical.update(parentRef.current);

      if (!isEditing && !document.getElementById("ModalEditBubble")) {
        Comical.stopEditing();
      }
    }, [bubbleItem, parentRef, selectedTab, bubblesRef, idx, width, height, isEditing]);

    useEffect(() => {
      buildBubble();
    }, [bubbleItem, buildBubble]);

    useEffect(() => {
      const ref = bubbleElementRef.current;
      if (!ref) return;

      ref.dataset.left = `${x * width}`;
      ref.dataset.top = `${y * height}`;
    }, [x, y, width, height]);

    const updateTail = useCallback(() => {
      const tail = (Comical.activeBubble as any)?.tails?.[0];
      if (tail) {
        bubblesRef.current[idx] = {
          ...bubblesRef.current[idx],
          tail: {
            tipX: tail.spec.tipX / width,
            tipY: tail.spec.tipY / height,
            midpointX: tail.spec.midpointX / width,
            midpointY: tail.spec.midpointY / height,
          },
        };
      }
    }, [bubblesRef, idx, width, height]);

    useEffect(() => {
      const el = bubbleElementRef.current;
      if (!el) return;

      el.addEventListener("dblclick", updateTail);
      return () => el.removeEventListener("dblclick", updateTail);
    }, [updateTail]);

    useEffect(() => {
      const el = bubbleElementRef.current;
      if (!el || !isEditing) return;

      let isDragging = false;
      let startX = 0;
      let startY = 0;

      const onMouseDown = (e: MouseEvent) => {
        isDragging = true;
        startX = e.clientX;
        dragIdRef.current = idx;
        startY = e.clientY;
      };

      const onMouseMove = (e: MouseEvent) => {
        if (!isDragging || dragIdRef.current !== idx || (e as any).__dispatched) return;

        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;

        const currentLeft = parseFloat(el.dataset.left || "0") + deltaX;
        const currentTop = parseFloat(el.dataset.top || "0") + deltaY;

        const maxLeft = width - el.offsetWidth;
        const maxTop = height - el.offsetHeight;

        const newLeft = Math.max(0, Math.min(currentLeft, maxLeft));
        const newTop = Math.max(0, Math.min(currentTop, maxTop));

        el.style.left = `${(newLeft * 100) / width}%`;
        el.dataset.left = newLeft.toString();

        el.style.top = `${(newTop * 100) / height}%`;
        el.dataset.top = newTop.toString();

        bubblesRef.current[idx] = {
          ...bubblesRef.current[idx],
          x: newLeft / width,
          y: newTop / height,
        };

        startX = e.clientX;
        startY = e.clientY;

        const newEvent = new MouseEvent(e.type, {
          bubbles: true,
          cancelable: true,
          clientX: e.clientX,
          clientY: e.clientY,
          screenX: e.screenX,
          screenY: e.screenY,
          view: window,
        });
        (newEvent as any).__dispatched = true;
        fabricCanvasRef?.current?.upperCanvasEl?.dispatchEvent?.(newEvent);
      };

      const onMouseUp = () => {
        isDragging = false;
        dragIdRef.current = null;
      };

      el.addEventListener("mousedown", onMouseDown);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);

      return () => {
        el.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      };
    }, [isEditing, bubblesRef, idx, width, height, dragIdRef]);

    return (
      <div
        id={idBubble(idx)}
        className={classNames("dialogue is-bubble-pattern", {
          "cursor-move": isEditing,
          "cursor-default": !isEditing,
        })}
        ref={(r) => {
          if (r) {
            bubbleElementRef.current = r;
            // bubbleRef.current[idx] = r;
          }
        }}
        style={bubbleStyle}
        data-left="0"
        data-top="0"
        onClick={() => {
          if (setSelectedIndex) {
            setSelectedIndex(idx);
          }
        }}
      >
        <BubbleContent
          content={bubbleItem.content}
          fontFamily={fontStyles.fontFamily}
          fontWeight={fontStyles.fontWeight}
          fontSize={bubbleItem?.fontSize * scale}
          fontStyle={bubbleItem?.fontStyle || "normal"}
          color={bubbleItem.bubbleFontColor}
        />
      </div>
    );
  },
  arePropsEqual
);

BubblePattern.displayName = "BubblePattern";

function arePropsEqual(prevProps: BubblePatternProps, nextProps: BubblePatternProps) {
  return (
    prevProps.idx === nextProps.idx &&
    prevProps.isEditing === nextProps.isEditing &&
    prevProps.scale === nextProps.scale &&
    prevProps.bubbleItem === nextProps.bubbleItem // Reference equality check
  );
}

export default BubblePattern;

interface BubblePatternProps {
  idx: number;
  isEditing: boolean;
  // bubbleRef: React.MutableRefObject<HTMLDivElement[]>;
  bubbleItem: BubbleDetail;
  scale: number;
  parentRef: React.RefObject<HTMLDivElement>;
  width: number;
  height: number;
  bubblesRef: React.MutableRefObject<BubbleDetail[]>;
  selectedTab?: string;
  setSelectedIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  fabricCanvasRef?: React.MutableRefObject<fabric.Canvas | null>;
}
