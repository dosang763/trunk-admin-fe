import { IEffect3, IText3 } from "@/app/API/AIChapterService3.type";
import { fontWeightMap } from "@/app/constants/font";
import { Comical } from "comicaljs";
import * as fabric from "fabric";
import html2canvas from "html2canvas-pro";
import { useCallback, useEffect, useState } from "react";
import { IImageState } from "../../EditArea";
import { TypeTabEditModal } from "../../ModalEditBubble";

const { FabricImage, FabricText } = fabric;
const TARGET_SCALE = 1;

export const useTextItemManagement = (
  fabricCanvasRef: React.RefObject<fabric.Canvas | null>,
  listItem: (IEffect3 | IText3)[],
  editState: IImageState,
  scale: number,
  scaleWidth: number,
  setPositionListForm: React.Dispatch<
    React.SetStateAction<
      {
        x: number;
        y: number;
        zIndex: number;
      }[]
    >
  >,
  selectedItemIndex?: number,
  selectedTab?: TypeTabEditModal,
  handleDeleteItem?: (idx: number) => void,
  handleChangeItem?: (b: Partial<IText3>) => void,
  setSelectedItemIndex?: React.Dispatch<React.SetStateAction<number | undefined>>,
  setSelectedTab?: React.Dispatch<React.SetStateAction<TypeTabEditModal>>
) => {
  const [itemTextSelected, setItemTextSelected] = useState<IText3 | null>(null);

  // Helper function to create close button
  const createCloseButton = (img: fabric.Image) => {
    const closeButton = new fabric.Circle({
      radius: 10,
      fill: "red",
      originX: "center",
      originY: "center",
      selectable: false,
    });

    const closeButtonText = new FabricText("x", {
      fontSize: 12,
      fill: "white",
      originX: "center",
      originY: "center",
      selectable: false,
    });

    return new fabric.Group([closeButton, closeButtonText], {
      left: img.left + img.width * img.scaleX * scale + 10,
      top: img.top,
      selectable: false,
      evented: true,
    });
  };

  // Common handler for object transformations
  const handleObjectTransform = (target: any) => {
    const { left, top, angle, scaleX, scaleY, id, flipY, flipX } = target;
    handleChangeItem?.({
      rotate: angle,
      x: left / scale,
      y: top / scale,
      zIndex: id as number,
      scaleX: scaleX / scale,
      scaleY: scaleY / scale,
      flipX,
      flipY,
    });
  };

  // Stop editing function
  const renderEffect = useCallback(async (effect: IEffect3) => {
    if (!fabricCanvasRef?.current) return;
    const fabricCanvas = fabricCanvasRef.current;

    try {
      const img = await FabricImage.fromURL(effect.image || "", { crossOrigin: "anonymous" });
      const {
        rotate = img.angle,
        width = img.width,
        height = img.height,
        x = 100,
        y = 100,
        scaleX = 100 / img.width,
        scaleY = 100 / img.width,
        zIndex,
        flipX,
        flipY,
      } = effect;

      img.set({
        id: zIndex,
        left: x * scale,
        top: y * scale,
        angle: rotate,
        hasBorders: false,
        selectable: true,
        scaleX: scaleX * scale,
        scaleY: scaleY * scale,
        height,
        width,
        flipX,
        flipY,
      });

      handleChangeItem?.({ zIndex, width, height });
      if (effect.scaleX === undefined || effect.scaleY === undefined) {
        handleChangeItem?.({ zIndex, scaleX, scaleY });
      }

      const closeGroup = createCloseButton(img);
      closeGroup.on("mousedown", () => {
        handleDeleteItem?.(zIndex);
        fabricCanvas.remove(img);
        fabricCanvas.remove(closeGroup);
        fabricCanvas.requestRenderAll();
      });

      fabricCanvas.add(img);
      fabricCanvas.add(closeGroup);

      // Event handlers
      const mouseDownHandler = (e: any) => {
        if (e.target === img) {
          setSelectedTab?.("image");
        }
      };

      const objectMovingHandler = (e: any) => {
        if (e.target === img) {
          closeGroup.set({
            left: img.left + img.width * img.scaleX * scale + 10,
            top: img.top,
          });
          closeGroup.setCoords();
          handleObjectTransform(e.target);
        }
      };

      const objectScalingHandler = (e: any) => {
        if (e.target === img) {
          closeGroup.set({
            left: img.left + img.width * img.scaleX * scale + 10,
            top: img.top,
          });
          closeGroup.setCoords();
          handleObjectTransform(e.target);
        }
      };

      const objectRotatingHandler = (e: any) => {
        if (e.target === img) {
          handleObjectTransform(e.target);
        }
      };

      fabricCanvas.on("mouse:down", mouseDownHandler);
      fabricCanvas.on("object:moving", objectMovingHandler);
      fabricCanvas.on("object:scaling", objectScalingHandler);
      fabricCanvas.on("object:rotating", objectRotatingHandler);

      // Cleanup function
      return () => {
        fabricCanvas.off("mouse:down", mouseDownHandler);
        fabricCanvas.off("object:moving", objectMovingHandler);
        fabricCanvas.off("object:scaling", objectScalingHandler);
        fabricCanvas.off("object:rotating", objectRotatingHandler);
      };
    } catch (error) {
      console.error("Error loading effect image:", error);
    }
  }, []);

  const convertHtmlToImage = async (html: string): Promise<string> => {
    const hiddenDiv = document.createElement("div");
    hiddenDiv.style.position = "absolute";
    hiddenDiv.style.left = "-9999px";
    hiddenDiv.style.overflow = "hidden";
    hiddenDiv.style.width = "fit-content";

  // Add styles to remove whitespace
    hiddenDiv.style.margin = "0";
    hiddenDiv.style.padding = "0";
    hiddenDiv.style.border = "none";
    hiddenDiv.style.background = "transparent";

    hiddenDiv.innerHTML = html;

    hiddenDiv.style.backgroundColor = "transparent";
    hiddenDiv.style.textRendering = "optimizeSpeed";
    hiddenDiv.style.boxShadow = "none";

    document.body.appendChild(hiddenDiv);

    try {
      const canvas = await html2canvas(hiddenDiv, {
        scale: TARGET_SCALE,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        removeContainer: true,
        windowWidth: hiddenDiv.scrollWidth,
        windowHeight: hiddenDiv.scrollHeight,
        ignoreElements: (element) => {
          return false;
        },
      });

      return canvas.toDataURL("image/png");
    } finally {
      document.body.removeChild(hiddenDiv);
    }
  };

  // Render text items on the canvas
  const renderText = useCallback(async (txt: IText3) => {
    if (!fabricCanvasRef?.current) return;
    const fabricCanvas = fabricCanvasRef.current;

    const {
      fontFamily = "",
      fontSize = 16,
      fontWeight = "",
      fontStyle = "",
      text: content,
      x = 100,
      y = 100,
      rotate,
      scaleX,
      scaleY,
      zIndex,
      fontColor = "",
      textAlign = "",
      flipX,
      flipY,
    } = txt;

    try {
      const imageUrl = await convertHtmlToImage(
        `<div style="
              min-width: 20px; 
              padding: 5px; 
              max-width: 688px; 
              font-family: ${fontFamily};
              user-select: text;
              white-space: pre-wrap;
              word-break: break-word;
              font-size: ${fontSize}px; 
              text-align: left; 
              color: ${fontColor}; 
              font-style: ${txt.textJson ? "" : fontStyle}; 
              font-weight: ${fontWeight ? fontWeightMap[fontWeight.toLowerCase()] || 400 : 400};
          ">
            ${content}
          </div>`
      );

      const img = await FabricImage.fromURL(imageUrl, { crossOrigin: "anonymous" });
      const compensationScale = 1 / TARGET_SCALE;

      img.set({
        id: zIndex,
        left: x,
        top: y,
        angle: rotate,
        hasBorders: false,
        selectable: true,
        scaleX: scaleX ? scaleX / scale : scale * compensationScale,
        scaleY: scaleY ? scaleY / scale : scale * compensationScale,
        flipX,
        flipY,
      });

      fabricCanvas.add(img);

      // Event handlers
      const mouseDownHandler = (e: any) => {
        if (e.target === img) {
          setSelectedTab?.("text");
          setSelectedItemIndex?.(zIndex);
          setItemTextSelected(txt);
        }
      };

      const objectMovingHandler = (e: any) => {
        if (e.target === img) {
          handleObjectTransform(e.target);
        }
      };

      const objectScalingHandler = (e: any) => {
        if (e.target === img) {
          handleObjectTransform(e.target);
        }
      };

      const objectRotatingHandler = (e: any) => {
        if (e.target === img) {
          handleObjectTransform(e.target);
        }
      };

      fabricCanvas.on("mouse:down", mouseDownHandler);
      fabricCanvas.on("object:moving", objectMovingHandler);
      fabricCanvas.on("object:scaling", objectScalingHandler);
      fabricCanvas.on("object:rotating", objectRotatingHandler);

      // Cleanup function
      return () => {
        fabricCanvas.off("mouse:down", mouseDownHandler);
        fabricCanvas.off("object:moving", objectMovingHandler);
        fabricCanvas.off("object:scaling", objectScalingHandler);
        fabricCanvas.off("object:rotating", objectRotatingHandler);
      };
    } catch (error) {
      console.error("Error rendering text:", error);
    }
  }, []);

  // Render all items in the list
  const renderList = useCallback(async () => {
    if (!fabricCanvasRef?.current) return;

    const fabricCanvas = fabricCanvasRef.current;

    const currentObjects = fabricCanvas.getObjects();
    if (currentObjects.length > 0) {
      fabricCanvas.clear();
    }

    await Promise.all(
      listItem.map(async (item) => {
        if (!item || item.isDisable) return;
        const existingObj = fabricCanvas.getObjects().find((obj: any) => obj.id === item.zIndex);

        if (!existingObj) {
          if ((item as IEffect3).image) {
            await renderEffect(item as IEffect3);
          } else {
            await renderText(item as IText3);
          }
        }
      })
    );
  }, [listItem, renderEffect, renderText, fabricCanvasRef]);

  // Effect for rendering items
  useEffect(() => {
    renderList();
  }, [listItem.length]);

  // Effect for handling text selection
  useEffect(() => {
    if (selectedTab === "text") {
      if (selectedItemIndex === undefined) {
        const firstItemWithText = listItem.find(
          (item) => "text" in item && item.text && !item.isDisable
        );
        setSelectedItemIndex?.(firstItemWithText?.zIndex);
        setItemTextSelected(firstItemWithText as IText3 | null);
      }
    } else if (selectedTab !== "image") {
      setSelectedItemIndex?.(undefined);
      setItemTextSelected(null);
    }
  }, [listItem, selectedItemIndex, selectedTab, setSelectedItemIndex]);

  // Effect for handling text updates
  useEffect(() => {
    if (!fabricCanvasRef.current || selectedItemIndex === undefined || selectedTab !== "text")
      return;

    const fabricCanvas = fabricCanvasRef.current;
    const selectedObj = fabricCanvas.getObjects().find((obj: any) => obj.id === selectedItemIndex);
    const listItemObj = listItem.find((item) => item.zIndex === selectedItemIndex) as
      | IText3
      | undefined;

    if (selectedObj && listItemObj && itemTextSelected?.text !== listItemObj.text) {
      fabricCanvas.remove(selectedObj);
      setItemTextSelected(listItemObj);
      renderText(listItemObj);
    }
  }, [listItem, selectedItemIndex, selectedTab, itemTextSelected, fabricCanvasRef, renderText]);

  // Update position form
  useEffect(() => {
    const listItemObj = listItem.find((item) => item.zIndex === selectedItemIndex);
    setPositionListForm((prev) =>
      prev.map((item) =>
        item.zIndex === selectedItemIndex
          ? {
              x: listItemObj?.x || 100 / scale,
              y: listItemObj?.y || 100 / scale,
              zIndex: item.zIndex,
            }
          : item
      )
    );
  }, [selectedItemIndex, listItem, setPositionListForm, scale]);

  // Effect for handling text selection
  useEffect(() => {
    if (!fabricCanvasRef.current) return;
    const canvas = fabricCanvasRef.current;
    canvas.selection = false;
    canvas.skipTargetFind = false;
    canvas.on("selection:updated", () => canvas.discardActiveObject());
    canvas.forEachObject((obj) => {
      obj.set({
        selection: false,
        evented: true,
      });
    });

    return () => {
      canvas.off("selection:updated");
    };
  }, [fabricCanvasRef]);

  return {
    stopEditing: () => {
      if (fabricCanvasRef.current) {
        Comical.hideHandles();
        const fabricCanvas = fabricCanvasRef.current;
        fabricCanvas.discardActiveObject();
        fabricCanvas.forEachObject((obj) => {
          obj.set({
            hasBorders: false,
            hasControls: false,
            selectable: false,
          });
          if (obj.type === "group") {
            fabricCanvas.remove(obj);
          }
        });
        fabricCanvas.renderAll();
      }
    },
    deleteText: (idx: number) => {
      if (!fabricCanvasRef?.current) return;
      const fabricCanvas = fabricCanvasRef.current;
      const objectToRemove = fabricCanvas.getObjects().find((obj: any) => obj.id === idx);
      if (objectToRemove) fabricCanvas.remove(objectToRemove);
    },
  };
};
