import { IEffect, IText } from "@/app/API/AIChapterService2.type";
import { fontWeightMap } from "@/app/constants/font";
import { SceneConstant } from "@/app/constants/scene";
import classNames from "classnames";
import { Comical } from "comicaljs";
import * as fabric from "fabric";
import html2canvas from "html2canvas-pro";
import React, { HTMLAttributes, useEffect, useImperativeHandle, useRef } from "react";
import { Cut, IEffect3, IText3 } from "../../../API/AIChapterService3.type";
import Bubbles3, { BubbleDetail } from "./Bubbles3";

const { Canvas, FabricImage, FabricText } = fabric;

export interface Scene3Ref {
  listBubble: BubbleDetail[];
  fabricCanvasRef: React.MutableRefObject<fabric.Canvas | null>;
  stopEditing?: () => void;
  completedEditing?: () => void;
  updateParent: () => void;
  deleteText: (idx: number) => void;
  exportBubbleAsImage: () => Promise<string | undefined>;
}

interface SceneProps extends HTMLAttributes<HTMLDivElement> {
  forwardedRef?: React.RefObject<Scene3Ref | undefined>;
  isOpen: boolean;
  item: Cut;
  bubbles: BubbleDetail[];
  listItem: (IEffect3 | IText3)[];
  scale?: number;
  width?: number;
  height?: number;
  classScene?: string;
  setSelectedIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  customClass?: string;
  customClassDiv?: string;
  index?: string;
}

const Scene3 = ({
  forwardedRef,
  isOpen,
  item,
  bubbles,
  listItem,
  scale = 1,
  width = SceneConstant.originalWidth,
  height = SceneConstant.originalHeight,
  classScene,
  setSelectedIndex,
  customClass,
  customClassDiv,
  index,
  ...props
}: SceneProps) => {
  const bubblesRef = useRef<BubbleDetail[]>([]);
  const parentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const layerImageRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  const scaleWidth = width * scale;
  const scaleHeight = height * scale;

  const imageUrl =
    item.images[item.imageIndex]?.finishedImage || item.images[item.imageIndex]?.image;

  const widthScene =
    (item.images[item.imageIndex]?.imageWidth ?? SceneConstant.originalWidth) * scale;
  const heightScene =
    (item.images[item.imageIndex]?.imageHeight ?? SceneConstant.originalHeight) * scale;

  useImperativeHandle(forwardedRef, () => {
    return {
      listBubble: bubblesRef.current,
      updateParent: () => {
        if (parentRef.current) {
          Comical.update(parentRef.current);
        } else throw new Error("Parent ref not found");
      },
      fabricCanvasRef: fabricCanvasRef,
      deleteText: (idx: number) => {
        if (!fabricCanvasRef?.current) return;
        const fabricCanvas = fabricCanvasRef.current;
        const objects = fabricCanvas.getObjects();
        const objectToRemove = objects.find((obj: any) => {
          return obj.id === idx;
        });
        if (objectToRemove) {
          fabricCanvas.remove(objectToRemove);
        }
      },
      exportBubbleAsImage,
    };
  });

  bubblesRef.current = bubbles;

  useEffect(() => {
    if (!layerImageRef.current || !fabricCanvasRef) return;
    const fabricEffect = new Canvas(layerImageRef.current, {
      width: scaleWidth,
      height: scaleHeight,
    });

    fabricCanvasRef.current = fabricEffect;

    return () => {
      try {
        fabricEffect.dispose();
        fabricCanvasRef.current = null;
      } catch (error) {
        console.log(error);
      }
    };
  }, [scaleHeight, scaleWidth]);

  useEffect(() => {
    const renderItem = async () => {
      if (!fabricCanvasRef?.current) return;
      const fabricCanvas = fabricCanvasRef.current;
      const objects = fabricCanvas.getObjects();
      objects.forEach((obj: any) => fabricCanvas.remove(obj));

      for (let index = 0; index < listItem.length; index++) {
        const item = listItem[index];
        if ((item as IEffect).image) {
          const effect = item as IEffect;
          const objects = fabricCanvas.getObjects();
          const objectToRemove = objects.find((obj: any) => {
            return obj.id === effect.zIndex;
          });
          if (objectToRemove) {
            fabricCanvas.remove(objectToRemove);
          }
          const {
            rotate = 0,
            image,
            width,
            height,
            scaleX = 1,
            scaleY = 1,
            x = 100,
            y = 100,
            zIndex,
          } = effect;

          // Add an image to the canvas
          await FabricImage.fromURL(image || "", { crossOrigin: "anonymous" }).then((img: any) => {
            if (!fabricCanvasRef.current) return;
            img.set({
              id: zIndex,
              left: x * scale,
              top: y * scale,
              angle: rotate,
              hasBorders: false,
              selectable: false,
              hasControls: false,
              scaleX: scaleX * scale,
              scaleY: scaleY * scale,
              width,
              height,
            });

            fabricCanvas.add(img);
          });
        } else {
          const txt = item as IText;
          if (!fabricCanvasRef?.current) return;
          const fabricCanvas = fabricCanvasRef.current;
          const objects = fabricCanvas.getObjects();
          const objectToRemove = objects.find((obj: any) => {
            return obj.id === txt.zIndex;
          });
          if (objectToRemove) {
            fabricCanvas.remove(objectToRemove);
          }
          const {
            fontFamily = "Arial",
            fontSize = 400,
            fontWeight = "medium",
            fontStyle = "normal",
            text: content,
            x = 100 * scale,
            y = 100 * scale,
            scaleX = 1,
            scaleY = 1,
            width,
            height,
            rotate,
            fontColor = "rgb(71, 34, 3)",
          } = txt;
          fabricCanvasRef.current.setZoom(1);

          await document.fonts.load(`${fontSize}px '${fontFamily}'`);

          const text = new FabricText(content, {
            id: txt.zIndex,
            left: x * scale,
            top: y * scale,
            fontSize,
            fontFamily,
            fontStyle,
            width,
            height,
            angle: rotate || 0,
            scaleX: scaleX * scale,
            scaleY: scaleY * scale,
            // backgroundColor: "#FFFFFF",
            // fill: "#FFFFFF",
            // color: "#000",
            // stroke: "#000",
            hasControls: false,
            fill: fontColor,
            selectable: false,
          });
          // setCurrentText(text);
          text.set({
            fontWeight: fontWeightMap[fontWeight.toLowerCase()],
          });

          fabricCanvas.add(text);
        }
      }
    };

    renderItem();
  }, [listItem]);

  const isFinishedImage = item.images[item.imageIndex]?.finishedImage;

  const exportBubbleAsImage = async () => {
    if (!parentRef.current) return;

    const images = parentRef.current.querySelectorAll("img");
    images.forEach((img) => (img.style.display = "none"));

    const canvas = await html2canvas(parentRef.current as any, {
      backgroundColor: null,
      scale: 1,
    });

    const img = canvas.toDataURL("image/png");
    images.forEach((img) => (img.style.display = ""));

    return img;
  };

  return (
    <>
      <div
        className={`scene bg-white border border-[#171717/20] rounded-md overflow-hidden ${customClassDiv}`}
        {...props}
      >
        <div
          id="panel"
          className={classNames(classScene, "relative bg-white")}
          ref={parentRef}
          style={
            {
              width: scaleWidth,
              height: heightScene,
              // minWidth: SceneConstant.originalWidth,
              // minHeight: SceneConstant.originalHeight,
            } as React.CSSProperties & {
              WebkitUserDrag: "none";
              userSelect: "none";
            }
          }
        >
          {!item.images[item.imageIndex]?.finishedImage && (
            <div
              className={classNames("absolute left-0 right-0 z-10 select-none")}
              style={{ width: scaleWidth, height: heightScene }}
            >
              <canvas
                ref={layerImageRef}
                style={
                  {
                    width: `${isFinishedImage ? scaleWidth : widthScene}px`,
                    height: `${heightScene}px`,
                    WebkitUserDrag: "none",
                  } as React.CSSProperties
                }
              />
            </div>
          )}

          <img
            className={`comic-panel-${index}`}
            ref={imageRef}
            src={imageUrl}
            alt=""
            style={
              {
                // width: `${isFinishedImage ? scaleWidth : widthScene}px`,
                // height: heightScene,
                WebkitUserDrag: "none",
                userSelect: "none",
              } as React.CSSProperties
            }
          />
          {!item.images[item.imageIndex]?.finishedImage && (
            <Bubbles3
              isOpen={isOpen}
              parentRef={parentRef}
              bubblesForm={bubbles}
              isEditing={false}
              scale={scale}
              width={widthScene}
              height={heightScene}
              bubblesRef={bubblesRef}
              setSelectedIndex={setSelectedIndex}
            />
          )}
        </div>
      </div>
    </>
  );
};

Scene3.displayName = "Scene3";

export default Scene3;
