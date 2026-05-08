import { IEffect, IText } from "@/app/API/AIChapterService2.type";
import { fontWeightMap } from "@/app/constants/font";
import { SceneConstant } from "@/app/constants/scene";
import classNames from "classnames";
import { Comical } from "comicaljs";
import * as fabric from "fabric";
import React, { HTMLAttributes, useEffect, useImperativeHandle, useRef } from "react";
import Bubbles, { BubbleDetail } from "./Bubbles";
import { IImageState } from "./EditArea";

const { Canvas, FabricImage, FabricText } = fabric;

export interface SceneRef {
  listBubble: BubbleDetail[];
  fabricCanvasRef: React.MutableRefObject<fabric.Canvas | null>;
  updateParent: () => void;
  deleteText: (idx: number) => void;
}

interface SceneProps extends HTMLAttributes<HTMLDivElement> {
  forwardedRef?: React.RefObject<SceneRef | undefined>;
  isOpen: boolean;
  imageUrl: string;
  bubbles: BubbleDetail[];
  listItem: (IEffect | IText)[];
  scale?: number;
  width?: number;
  height?: number;
  // bubblesRef: React.MutableRefObject<BubbleDetail[]>;
  classScene?: string;
  selectedItemIndex?: number;
  selectedTab: "text" | "image" | "bubble" | "edit";
  setSelectedIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  handleDeleteItem?: (idx: number) => void;
  handleChangeItem?: (b: Partial<IText>) => void;
  setSelectedItemIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  setSelectedTab?: React.Dispatch<React.SetStateAction<"text" | "image" | "bubble" | "edit">>;
  imageHeight?: number;
  imageWidth?: number;
  editState: IImageState;
  setEditState: React.Dispatch<React.SetStateAction<IImageState | undefined>>;
}

const EditableScene = ({
  forwardedRef,
  isOpen,
  imageUrl,
  bubbles,
  listItem,
  scale = 1,
  width = SceneConstant.originalWidth,
  height = SceneConstant.originalHeight,
  classScene,
  selectedItemIndex,
  selectedTab,
  setSelectedIndex,
  handleDeleteItem,
  handleChangeItem,
  setSelectedItemIndex,
  setSelectedTab,
  imageHeight,
  editState,
  setEditState,
  imageWidth,
  ...props
}: SceneProps) => {
  const bubblesRef = useRef<BubbleDetail[]>([]);
  const parentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const layerImageRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);

  const scaleWidth = width * scale;
  const scaleHeight = height * scale;

  const widthScene = (imageWidth ?? SceneConstant.originalWidth) * scale;
  const heightScene = (imageHeight ?? SceneConstant.originalHeight) * scale;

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
  }, []);

  useEffect(() => {
    const renderEffect = async (effect: IEffect) => {
      if (!fabricCanvasRef?.current) return;
      const fabricCanvas = fabricCanvasRef.current;

      // Add an image to the canvas
      await FabricImage.fromURL(effect.image || "", { crossOrigin: "anonymous" }).then(
        (img: any) => {
          const {
            rotate = 0,
            width = img.width,
            height = img.height,
            x = 100,
            y = 100,
            scaleX = 100 / img.width,
            scaleY = 100 / img.width,
            zIndex,
          } = effect;

          if (!fabricCanvasRef.current) return;
          img.set({
            id: zIndex,
            left: x * scale,
            top: y * scale,
            angle: rotate,
            hasBorders: false,
            selectable: true,
            hasControls: true,
            scaleX: scaleX * scale,
            scaleY: scaleY * scale,
            height,
            width,
          });
          handleChangeItem?.({ zIndex, width, height });
          if (effect.scaleX === undefined || effect.scaleY === undefined) {
            handleChangeItem?.({ zIndex, scaleX, scaleY });
          }

          // Create a close button (red circle with an "X")
          const closeButton = new fabric.Circle({
            radius: 10,
            fill: "red",
            originX: "center",
            originY: "center",
            selectable: false, // Prevent the button from being selected directly
          });

          const closeButtonText = new FabricText("X", {
            fontSize: 12,
            fill: "white",
            originX: "center",
            originY: "center",
            selectable: false,
          });

          // Group the circle and the "X" to form a button
          const closeGroup = new fabric.Group([closeButton, closeButtonText], {
            left: img.left + img.width * img.scaleX * scale + 10,
            top: img.top,
            selectable: false,
            evented: true,
          });

          // Add click event to the close button group
          closeGroup.on("mousedown", function () {
            handleDeleteItem?.(zIndex);
            fabricCanvas.remove(img);
            fabricCanvas.remove(closeGroup);
            fabricCanvas.requestRenderAll();
          });

          // Add objects to fabricCanvas
          fabricCanvas.add(img);
          fabricCanvas.add(closeGroup);

          fabricCanvas.on("mouse:down", function (e: any) {
            if (e.target === img) {
              setSelectedTab?.("image");
            }
          });

          // Keep the close button positioned correctly relative to the image
          fabricCanvas.on("object:moving", function (e: any) {
            if (e.target === img) {
              closeGroup.set({
                left: img.left + img.width * img.scaleX * scale + 10,
                top: img.top,
              });
              closeGroup.setCoords();
              const { left, top, angle, scaleX, scaleY, id } = e.target;
              handleChangeItem?.({
                rotate: angle,
                x: left / scale,
                y: top / scale,
                zIndex: id,
                scaleX: scaleX / scale,
                scaleY: scaleY / scale,
              });
            }
          });

          fabricCanvas.on("object:scaling", function (e: any) {
            if (e.target === img) {
              closeGroup.set({
                left: img.left + img.width * img.scaleX * scale + 10,
                top: img.top,
              });
              closeGroup.setCoords();
              const { left, top, angle, scaleX, scaleY, id } = e.target;
              handleChangeItem?.({
                rotate: angle,
                x: left / scale,
                y: top / scale,
                zIndex: id,
                scaleX: scaleX / scale,
                scaleY: scaleY / scale,
              });
            }
          });

          fabricCanvas.on("object:rotating", function (e: any) {
            if (e.target === img) {
              const { left, top, angle, scaleX, scaleY, id } = e.target;
              handleChangeItem?.({
                rotate: angle,
                x: left / scale,
                y: top / scale,
                zIndex: id,
                scaleX: scaleX / scale,
                scaleY: scaleY / scale,
              });
            }
          });
        }
      );
    };

    const renderText = async (txt: IText) => {
      if (!fabricCanvasRef?.current) return;
      const fabricCanvas = fabricCanvasRef.current;
      const {
        fontFamily = "Arial",
        fontSize = 400,
        fontWeight = "medium",
        fontStyle = "normal",
        text: content,
        x = 100,
        y = 100,
        width,
        height,
        rotate,
        scaleX = 1,
        scaleY = 1,
        zIndex,
        fontColor = "rgb(71, 34, 3)",
      } = txt;
      fabricCanvasRef.current.setZoom(1);

      const text = new FabricText(content, {
        id: zIndex,
        left: x * scale,
        top: y * scale,
        fontSize,
        fontFamily,
        fontStyle,
        width,
        height,
        angle: rotate || 0,
        padding: 10,
        hasBorders: true,
        scaleX: scaleX * scale,
        scaleY: scaleY * scale,
        // backgroundColor: "#FFFFFF",
        // fill: "#FFFFFF",
        // color: "#000",
        // stroke: "#000",
        hasControls: true,
        lockScalingFlip: false,
        objectCaching: false,
        fill: fontColor,
        selectable: true,
        editable: true,
      });
      // setCurrentText(text);
      text.initDimensions();
      text.setCoords();
      text.set({
        fontFamily: fontFamily,
        fontWeight: fontWeightMap[fontWeight.toLowerCase()],
      });
      text.setControlsVisibility({
        mt: true, // Top
        mb: true, // Bottom
        ml: true, // Left
        mr: true, // Right
      });

      fabricCanvas.add(text);
      // fabricCanvas.add(closeGroup);

      fabricCanvas.on("mouse:down", function (e: any) {
        if (e.target?.id === zIndex) {
          setSelectedItemIndex?.(zIndex);
          setSelectedTab?.("text");
        }
      });

      // // Keep the close button positioned correctly relative to the image
      fabricCanvas.on("object:moving", function (e: any) {
        if (e.target === text) {
          const { left, top, angle, scaleX, scaleY, id, width, height } = e.target;
          handleChangeItem?.({
            rotate: angle,
            x: left / scale,
            y: top / scale,
            zIndex: id,
            scaleX: scaleX / scale,
            scaleY: scaleY / scale,
          });
        }
      });

      fabricCanvas.on("object:scaling", function (e: any) {
        if (e.target === text) {
          // closeGroup.set({
          //     left: text.left + text.width * text.scaleX * scale + 10,
          //     top: text.top + 20,
          // });
          // closeGroup.setCoords();
          const { left, top, angle, scaleX, scaleY, id } = e.target;
          handleChangeItem?.({
            rotate: angle,
            x: left / scale,
            y: top / scale,
            zIndex: id,
            scaleX: scaleX / scale,
            scaleY: scaleY / scale,
          });
        }
      });

      fabricCanvas.on("object:rotating", function (e: any) {
        if (e.target === text) {
          const { left, top, angle, scaleX, scaleY, id } = e.target;
          handleChangeItem?.({
            rotate: angle,
            x: left / scale,
            y: top / scale,
            zIndex: id,
            scaleX: scaleX / scale,
            scaleY: scaleY / scale,
          });
        }
      });
      fabricCanvasRef?.current?.renderAll();
    };

    const renderList = async () => {
      for (let index = 0; index < listItem.length; index++) {
        const item = listItem[index];
        if (!item || item.isDisable) continue;
        if ((item as IEffect).image) {
          await renderEffect(item as IEffect);
        } else {
          await renderText(item as IText);
        }
      }
    };

    if (!fabricCanvasRef?.current) return;
    const fabricCanvas = fabricCanvasRef.current;
    const objects = fabricCanvas.getObjects();
    objects.forEach((obj: any) => {
      fabricCanvas.remove(obj);
    });
    renderList();
  }, [listItem.length]);

  useEffect(() => {
    if (selectedTab === "text") {
      for (let index = 0; index < listItem.length; index++) {
        const item = listItem[index];
        if (!item || item.isDisable) continue;
        if ((item as IText).text) {
          setSelectedItemIndex?.(item.zIndex);
          if (!fabricCanvasRef?.current) return;
          const fabricCanvas = fabricCanvasRef.current;
          const objects = fabricCanvas.getObjects();
          objects.forEach((obj: any) => {
            if (obj instanceof fabric.IText && (obj as any).id === item.zIndex) {
              obj.enterEditing();
              obj.selectAll();
            }
          });
          break;
        }
      }
    }
  }, [selectedTab]);

  useEffect(() => {
    if (selectedItemIndex === undefined || !fabricCanvasRef?.current) return;
    const objects = fabricCanvasRef.current.getObjects();
    const selectedText = objects.find((obj: any) => {
      return obj.id === selectedItemIndex;
    });

    const selectedItem = listItem.find((item) => item.zIndex === selectedItemIndex);
    if (!selectedText || !selectedItem) return;

    const { text, fontFamily, fontSize, fontStyle, fontWeight, fontColor } = selectedItem as IText;

    selectedText.set({
      text,
      fontSize,
      fontFamily,
      fontStyle,
      fontWeight: fontWeightMap[fontWeight.toLowerCase()],
      fill: fontColor,
    });

    selectedText.setCoords();
    fabricCanvasRef?.current?.renderAll();
  }, [listItem]);

  return (
    <>
      <div className="border border-[#171717/20] rounded-md overflow-hidden" {...props}>
        <div
          id="panel"
          className={classNames(classScene, "relative select-none")}
          ref={parentRef}
          style={{ width: scaleWidth, height: heightScene }}
        >
          <div
            className={classNames("absolute left-0 right-0 z-10 select-none")}
            style={
              {
                width: scaleWidth,
                height: heightScene,
                WebkitUserDrag: "none",
              } as React.CSSProperties
            }
          >
            <canvas
              ref={layerImageRef}
              style={
                {
                  width: `${scaleWidth}px`,
                  height: `${heightScene}px`,
                  WebkitUserDrag: "none",
                } as React.CSSProperties
              }
            />
          </div>
          <img
            className="comic-panel"
            ref={imageRef}
            src={editState.cropImage || editState.originalImage}
            alt=""
            width={editState.width || widthScene}
            height={editState.height || heightScene}
            style={
              {
                maxWidth: editState.cropWidth
                  ? editState.cropWidth * (editState.scaleX || 1)
                  : editState.width * (editState.scaleX || 1),
                height: editState.cropHeight
                  ? editState.cropHeight * (editState.scaleY || 1)
                  : editState.height * (editState.scaleY || 1),
                padding: 0,
                left: editState.left * scale,
                top: editState.top * scale,
                transformOrigin: "top left",
                transform: `rotate(${editState.angle}deg)`,
                WebkitUserDrag: "none",
                position: "absolute",
              } as React.CSSProperties
            }
          />
          <Bubbles
            isOpen={isOpen}
            parentRef={parentRef}
            bubblesForm={bubbles}
            isEditing={true}
            scale={scale}
            width={scaleWidth}
            height={heightScene}
            bubblesRef={bubblesRef}
            setSelectedIndex={setSelectedIndex}
            fabricCanvasRef={fabricCanvasRef}
          />
        </div>
      </div>
    </>
  );
};

EditableScene.displayName = "EditableScene";

export default EditableScene;
