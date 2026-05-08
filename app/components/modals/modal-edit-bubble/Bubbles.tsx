import { FONT_STYLE_NAME } from "@/app/constants/font";
import { Bubble, Comical, TailSpec } from "comicaljs";
import * as fabric from "fabric";
import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import BubblePattern from "./patterns/BubblePattern";

interface BubblesProps {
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
}

const Bubbles: React.FC<BubblesProps> = memo(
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
        if (!refBubble || !parentRef.current) return;
        // console.log("height", height);
        // console.log("width", width, bubblesRef.current[index]?.tail);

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
          borderStyle: "none",
        });

        Comical.startEditing([parentRef.current]);
        Comical.update(parentRef.current);
        // Stop editing if not editing and ModalEditBubble is not open
        if (!isEditing && !document.getElementById("ModalEditBubble")) {
          Comical.stopEditing();
        }
      },
      [bubblesRef, isEditing, parentRef, width, height]
    );

    useEffect(() => {
      const container = parentRef.current;
      let startDragX = 0;
      let startDragY = 0;
      let dragWhat: HTMLElement | undefined = undefined;
      let tail = (Comical.activeBubble as any)?.tails?.[0];

      if (!container || !isOpen || !isEditing) return;

      const updateTail = () => {
        tail = (Comical.activeBubble as any)?.tails?.[0];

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
      };

      const mouseDown = (ev: MouseEvent) => {
        if (!parentRef.current) return;
        startDragX = ev.clientX;
        startDragY = ev.clientY;
        const dragBubble = Comical.getBubbleHit(
          container,
          ev.clientX - parentRef.current.getBoundingClientRect().left,
          ev.clientY - parentRef.current.getBoundingClientRect().top
        );

        // const bounds = Comical.activeContainers;
        // console.log(">>>mouseDown", dragBubble, bounds);

        if (dragBubble?.content.id) {
          const index = getBubbleIndex(dragBubble.content.id);
          selectedIndex.current = index;
          setSelectedIndex?.(index);
        } else {
          // console.log("isNaN", ev);
        }
        dragWhat = dragBubble ? dragBubble.content : undefined;
        if (isEditing) {
          if ((ev as any).__dispatched) return;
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
      };

      const mouseMove = (ev: MouseEvent) => {
        window.getSelection()?.removeAllRanges();
        if (isEditing) {
          if ((ev as any).__dispatched) return;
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

        if (dragWhat) {
          const deltaX = ev.clientX - startDragX;
          const deltaY = ev.clientY - startDragY;

          // Get bubble width and height
          const bubbleWidth = dragWhat.offsetWidth;
          const bubbleHeight = dragWhat.offsetHeight;

          // Calculate new position
          let left = Number(dragWhat.dataset.left) + deltaX;
          let top = Number(dragWhat.dataset.top) + deltaY;

          // Constrain to parent boundaries, accounting for bubble dimensions
          left = Math.max(0, Math.min(left, width - bubbleWidth));
          top = Math.max(0, Math.min(top, height - bubbleHeight));

          // Update position
          dragWhat.dataset.left = left.toString();
          dragWhat.style.left = (left * 100) / width + "%";
          dragWhat.dataset.top = top.toString();
          dragWhat.style.top = (top * 100) / height + "%";

          startDragX = ev.clientX;
          startDragY = ev.clientY;

          bubblesRef.current[selectedIndex.current] = {
            ...bubblesRef.current[selectedIndex.current],
            x: +dragWhat.style.left.replace("%", "") / 100,
            y: +dragWhat.style.top.replace("%", "") / 100,
          };
        } else {
          updateTail();
        }
      };

      const mouseDbClick = () => {
        // console.log(">>>mouseDbClick");
        updateTail();
      };

      const mouseUp = () => {
        dragWhat = undefined;
        tail = undefined;
      };

      bubblesForm.forEach((_, i) => {
        reposition(bubbleRef.current[i], parentRef.current);
        buildBubble(bubblesForm, bubbleRef.current[i], i);
      });

      container.addEventListener("mousedown", mouseDown);
      container.addEventListener("mousemove", mouseMove);
      container.addEventListener("mouseup", mouseUp);
      container.addEventListener("dblclick", mouseDbClick);
      return () => {
        container.removeEventListener("mousedown", mouseDown);
        container.removeEventListener("mousemove", mouseMove);
        container.removeEventListener("mouseup", mouseUp);
        container.removeEventListener("dblclick", mouseDbClick);
      };
    }, [
      isOpen,
      bubblesForm,
      parentRef,
      isEditing,
      bubblesRef,
      width,
      height,
      setSelectedIndex,
      fabricCanvasRef,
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
          // Stop editing if not editing and ModalEditBubble is not open
          if (!isEditing && !document.getElementById("ModalEditBubble")) {
            Comical.stopEditing();
          }
        }
      } else {
        // Case add/update new bubble
        setTimeout(() => {
          // setTimeout fix for update fontWeight
          bubblesForm.forEach((_, i) => buildBubble(bubblesForm, bubbleRef.current[i], i));
        }, 0);
      }
    }, [bubblesForm, buildBubble, parentRef, isEditing]);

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
          return (
            <BubblePattern
              key={renderCount.current + bubbleItem.index}
              idx={i}
              isEditing={isEditing}
              bubbleRef={bubbleRef}
              bubbleItem={bubbleItem}
              scale={scale}
            />
          );
        })}
      </>
    );
  }
);

Bubbles.displayName = "Bubbles";

export default Bubbles;

const getBubbleIndex = (bubbleId: string) => {
  return Number(bubbleId.replace("bubble-", ""));
};

export interface BubbleDetail {
  type?: "add" | "edit";
  dialogueUuid: string;
  characterUuid: string;
  tail: TailSpec;
  x: number;
  y: number;
  content: string;
  bubble?: Bubble;
  character: string;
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
}
