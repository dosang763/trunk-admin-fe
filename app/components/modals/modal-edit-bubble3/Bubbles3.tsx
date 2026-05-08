import { Bubble, Comical, TailSpec } from "comicaljs";
import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { FONT_STYLE_NAME } from "../../../constants/font";
import BubblePattern from "./patterns/BubblePattern";
import * as fabric from "fabric";
import { TypeTabEditModal } from "./ModalEditBubble";

interface Bubbles3Props {
  isOpen: boolean;
  bubblesForm: BubbleDetail[];
  parentRef: React.RefObject<HTMLDivElement>;
  isEditing: boolean;
  scale: number;
  width: number;
  height: number;
  bubblesRef: React.MutableRefObject<BubbleDetail[]>;
  fabricCanvasRef?: React.MutableRefObject<fabric.Canvas | null>;
  setSelectedIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  selectedTab?: TypeTabEditModal;
}

const Bubbles3: React.FC<Bubbles3Props> = memo(
  ({
    isOpen,
    parentRef,
    bubblesForm,
    isEditing,
    bubblesRef,
    scale,
    width,
    height,
    fabricCanvasRef,
    setSelectedIndex,
    selectedTab,
  }) => {
    const bubblesFormBefore = useRef<BubbleDetail[]>(bubblesForm);
    const renderCount = useRef(0);
    const selectedIndex = useRef<number>(0);
    const bubbleRef = useRef<HTMLDivElement[]>([]);

    const reposition = useCallback(
      (bubbleEl: HTMLElement | null, parent: HTMLElement | null) => {
        if (!bubbleEl || !parent) return;

        const left = Number(bubbleEl.style.left.replace("%", ""));
        const top = Number(bubbleEl.style.top.replace("%", ""));
        bubbleEl.dataset.left = ((left * width) / 100).toString();
        bubbleEl.dataset.top = ((top * height) / 100).toString();
      },
      [width, height]
    );

    const buildBubble = useCallback(
      (bubblesForm: BubbleDetail[], refBubble: HTMLDivElement, index: number) => {
        if (!refBubble || !parentRef.current || selectedTab !== "bubble") return;

        const bubbleObj = new Bubble(refBubble);
        bubbleObj.setBubbleSpec({
          version: "1.0",
          style: bubblesForm[index]?.bubbleType ?? "speech",
          tails: [
            {
              tipX: bubblesRef.current[index]?.tail.tipX * width,
              tipY: bubblesRef.current[index]?.tail.tipY * height,
              midpointX: bubblesRef.current[index]?.tail.midpointX * width,
              midpointY: bubblesRef.current[index]?.tail.midpointY * height,
              autoCurve: false,
            },
          ],
          level: 1,
          backgroundColors: [
            bubblesRef.current[index]?.bubbleBackgroundColor ?? "rgba(255,255,255,0.9)",
          ],
        });
        Comical.startEditing([parentRef.current]);
        Comical.update(parentRef.current);

        if (!isEditing && !document.getElementById("ModalEditBubble")) {
          Comical.stopEditing();
        }
      },
      [parentRef, selectedTab, bubblesRef, width, height, isEditing]
    );

    const updateTail = useCallback(() => {
      if (selectedTab !== "bubble") return;
      const tail = (Comical.activeBubble as any)?.tails?.[0];

      if (tail) {
        const bubbleIndex = getBubbleIndex(tail?.bubble.content.id);

        bubblesRef.current[bubbleIndex] = {
          ...bubblesRef.current[bubbleIndex],
          tail: {
            ...tail.spec,
            tipX: tail.spec.tipX / width,
            tipY: tail.spec.tipY / height,
            midpointX: tail.spec.midpointX / width,
            midpointY: tail.spec.midpointY / height,
          },
        };
      }
    }, [selectedTab, bubblesRef, width, height]);

    const handleMouseDown = useCallback(
      (ev: MouseEvent) => {
        if (!parentRef.current) return;

        const startDragX = ev.clientX;
        const startDragY = ev.clientY;
        const containerRect = parentRef.current.getBoundingClientRect();
        const dragBubble = Comical.getBubbleHit(
          parentRef.current,
          ev.clientX - containerRect.left,
          ev.clientY - containerRect.top
        );

        if (dragBubble?.content.id) {
          const index = getBubbleIndex(dragBubble.content.id);
          selectedIndex.current = index;
          setSelectedIndex?.(index);
        }

        const dragWhat = dragBubble ? dragBubble.content : undefined;

        if (isEditing && !(ev as any).__dispatched) {
          const newEvent = new MouseEvent(ev.type, {
            bubbles: true,
            cancelable: true,
            clientX: ev.clientX,
            clientY: ev.clientY,
            screenX: ev.screenX,
            screenY: ev.screenY,
            view: window,
          });
          (newEvent as any).__dispatched = true;
          fabricCanvasRef?.current?.upperCanvasEl?.dispatchEvent?.(newEvent);
        }

        return { startDragX, startDragY, dragWhat };
      },
      [parentRef, isEditing, setSelectedIndex, fabricCanvasRef]
    );

    const handleMouseMove = useCallback(
      (ev: MouseEvent, dragState: any) => {
        window.getSelection()?.removeAllRanges();

        if (isEditing && !(ev as any).__dispatched) {
          const newEvent = new MouseEvent(ev.type, {
            bubbles: true,
            cancelable: true,
            clientX: ev.clientX,
            clientY: ev.clientY,
            screenX: ev.screenX,
            screenY: ev.screenY,
            view: window,
          });
          (newEvent as any).__dispatched = true;
          fabricCanvasRef?.current?.upperCanvasEl?.dispatchEvent?.(newEvent);
        }

        if (!isEditing || !parentRef.current || ev.buttons !== 1) return;

        const { startDragX, startDragY, dragWhat } = dragState || {};

        if (dragWhat) {
          const deltaX = ev.clientX - startDragX;
          const deltaY = ev.clientY - startDragY;
          const bubbleWidth = dragWhat.offsetWidth;
          const bubbleHeight = dragWhat.offsetHeight;

          let left = Number(dragWhat.dataset.left) + deltaX;
          let top = Number(dragWhat.dataset.top) + deltaY;

          left = Math.max(0, Math.min(left, width - bubbleWidth));
          top = Math.max(0, Math.min(top, height - bubbleHeight));

          dragWhat.dataset.left = left.toString();
          dragWhat.style.left = `${(left * 100) / width}%`;
          dragWhat.dataset.top = top.toString();
          dragWhat.style.top = `${(top * 100) / height}%`;

          dragState.startDragX = ev.clientX;
          dragState.startDragY = ev.clientY;

          bubblesRef.current[selectedIndex.current] = {
            ...bubblesRef.current[selectedIndex.current],
            x: +dragWhat.style.left.replace("%", "") / 100,
            y: +dragWhat.style.top.replace("%", "") / 100,
          };
        } else {
          updateTail();
        }
      },
      [isEditing, parentRef, width, height, bubblesRef, selectedIndex, updateTail, fabricCanvasRef]
    );

    const handleDoubleClick = useCallback(() => {
      updateTail();
    }, [updateTail]);

    useEffect(() => {
      const container = parentRef.current;
      if (!container || !isOpen || !isEditing) return;

      // Initialize bubbles
      bubblesForm.forEach((_, i) => {
        reposition(bubbleRef.current[i], parentRef.current);
        buildBubble(bubblesForm, bubbleRef.current[i], i);
      });

      let dragState: any = {};

      const mouseDown = (ev: MouseEvent) => {
        dragState = handleMouseDown(ev) || {};
      };

      const mouseMove = (ev: MouseEvent) => {
        handleMouseMove(ev, dragState);
      };

      const mouseUp = () => {
        dragState.dragWhat = undefined;
      };

      container.addEventListener("mousedown", mouseDown);
      container.addEventListener("mousemove", mouseMove);
      container.addEventListener("mouseup", mouseUp);
      container.addEventListener("dblclick", handleDoubleClick);

      return () => {
        container.removeEventListener("mousedown", mouseDown);
        container.removeEventListener("mousemove", mouseMove);
        container.removeEventListener("mouseup", mouseUp);
        container.removeEventListener("dblclick", handleDoubleClick);
      };
    }, [
      isOpen,
      isEditing,
      bubblesForm,
      parentRef,
      bubbleRef,
      handleMouseDown,
      handleMouseMove,
      handleDoubleClick,
      reposition,
      buildBubble,
    ]);

    useEffect(() => {
      const resize = () => {
        if (!parentRef.current) return;
        bubblesForm.forEach((_, i) => {
          reposition(bubbleRef.current[i], parentRef.current);
        });
        Comical.update(parentRef.current);
      };

      window.addEventListener("resize", resize);

      return () => {
        window.removeEventListener("resize", resize);
      };
    }, []);

    useEffect(() => {
      if (bubblesForm.length === 0) {
        // Case delete all bubble
        if (parentRef.current) {
          Comical.startEditing([parentRef.current]);
          Comical.update(parentRef.current);
          if (!isEditing && !document.getElementById("ModalEditBubble")) {
            Comical.stopEditing();
          }
        }
      } else {
        setTimeout(() => {
          bubblesForm.forEach((_, i) => buildBubble(bubblesForm, bubbleRef.current[i], i));
        }, 0);
      }
    }, [bubblesForm.length]);

    // Fix for list image
    useEffect(() => {
      if (isEditing) return;
      // Wait for fonts to load before building bubbles
      document.fonts.ready.then(() => {
        bubblesForm.forEach((_, i) => buildBubble(bubblesForm, bubbleRef.current[i], i));
      });
    }, [bubblesForm, buildBubble, isEditing]);

    useLayoutEffect(() => {
      const bubblesFormBeforeWithoutXy = bubblesFormBefore.current.map((item) => {
        const { x, y, ...rest } = item;
        return rest;
      });
      const bubblesFormWithoutXy = bubblesForm.map((item) => {
        const { x, y, ...rest } = item;
        return rest;
      });
      if (JSON.stringify(bubblesFormBeforeWithoutXy) !== JSON.stringify(bubblesFormWithoutXy)) {
        bubblesFormBefore.current = bubblesForm;
        renderCount.current++;
      }
    }, [bubblesForm]);

    return (
      <>
        {bubblesForm.map((bubbleItem, i) => {
          if (!bubbleItem.bubbleType) return null;
          else {
            return (
              <BubblePattern
                key={`bubble-${bubbleItem.index}-${i}`}
                idx={i}
                isEditing={isEditing}
                bubbleRef={bubbleRef}
                bubbleItem={bubbleItem}
                scale={scale}
              />
            );
          }
        })}
      </>
    );
  }
);

Bubbles3.displayName = "Bubbles";

export default Bubbles3;

const getBubbleIndex = (bubbleId: string) => {
  return Number(bubbleId.replace("bubble-", ""));
};

export interface BubbleDetail {
  [x: string]: any;
  type?: "add" | "edit";
  characterUuid: string;
  tail: TailSpec;
  x: number;
  y: number;
  content: string;
  plainText?: string;
  bubble?: Bubble;
  bubbleType: string;
  fontFamily: string;
  fontSize: number;
  index: number;
  // TODO
  bubbleWidth: "auto" | number;
  bubbleHeight: "auto" | number;
  fontWeight?: keyof typeof FONT_STYLE_NAME;
  fontStyle?: string;
  bubbleBackgroundColor?: string;
  bubbleBorderColor?: string;
  bubbleFontColor?: string;
  contentJson?: string;
}
