import Cropper from "cropperjs";
import * as fabric from "fabric";
import html2canvas from "html2canvas-pro";
import React, { useImperativeHandle, useLayoutEffect, useRef } from "react";
import { v4 } from "uuid";
import { SceneFrame2 } from "../../../API/AIChapterService2.type";
import { SceneConstant } from "../../../constants/scene";
import { TEditType } from "./ModalEditBubble";

const { Canvas, FabricImage } = fabric;

interface EditAreaProps {
  forwardedRef?: React.RefObject<IEditAreaRef | undefined>;
  item?: SceneFrame2;
  undoStack: IImageState[];
  redoStack: IImageState[];
  selectedEditType: TEditType;
  editState: IImageState;
  setUndoStack: React.Dispatch<React.SetStateAction<IImageState[]>>;
  setRedoStack: React.Dispatch<React.SetStateAction<IImageState[]>>;
  setEditState: React.Dispatch<React.SetStateAction<IImageState | undefined>>;
}

const EditArea = ({
  forwardedRef,
  item,
  undoStack,
  redoStack,
  selectedEditType,
  editState,
  setUndoStack,
  setRedoStack,
  setEditState,
}: EditAreaProps) => {
  const layerImageRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const fabricImageRef = useRef<fabric.Image | null>(null);
  const currentStateRef = useRef<IImageState | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);
  const cropperBoxRef = useRef<Partial<IImageState>>({});
  const boxId = v4();

  const getImageData = async () => {
    const image = fabricImageRef.current;
    const imageUrl = await getImage();
    return {
      left: image?.left ?? 0,
      top: image?.top ?? 0,
      width: image?.width ?? 0,
      height: image?.height ?? 0,
      scaleX: image?.scaleX ?? 1,
      scaleY: image?.scaleY ?? 1,
      angle: image?.angle ?? 0,
      image: editState.image,
      cropImage: editState.cropImage,
      cropX: editState.cropX,
      cropY: editState.cropY,
      cropWidth: editState.cropWidth,
      cropHeight: editState.cropHeight,
      finishImage: imageUrl,
      originalImage: editState.originalImage,
    };
  };

  const getImage = async () => {
    const element = document.getElementById(boxId);
    if (!element) return "";
    const canvas = await html2canvas(element, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
    });

    const resizedCanvas = document.createElement("canvas");
    const aspectRatio = element.offsetHeight / element.offsetWidth;
    resizedCanvas.width = SceneConstant.originalWidth;
    resizedCanvas.height = Math.round(SceneConstant.originalWidth * aspectRatio);
    const ctx = resizedCanvas.getContext("2d");

    if (ctx) {
      // Apply transformations to the context
      ctx.translate(editState.left, editState.top);
      ctx.rotate((editState.angle * Math.PI) / 180);
      ctx.scale(editState.scaleX || 1, editState.scaleY || 1);

      ctx.drawImage(canvas, 0, 0, resizedCanvas.width, resizedCanvas.height);
      const dataUrl = resizedCanvas.toDataURL(`image/jpeg`);
      return dataUrl;
    } else {
      throw new Error("Failed to create canvas context");
    }
  };

  const saveState = async (state?: IImageState) => {
    setRedoStack([]);
    const data = state ? state : await getImageData();
    const currentState = currentStateRef.current;
    setUndoStack((prev) => [...prev, currentState!]);
    currentStateRef.current = data;
    setEditState(() => data);
  };

  const undo = async () => {
    const data = await getImageData();
    setUndoStack((prev) => {
      if (prev.length > 0) {
        setRedoStack((prev) => [...prev, data]);
        const prevState = prev[prev.length - 1];
        currentStateRef.current = prevState;
        setEditState(() => prevState);
        reloadImages(prevState);
        return prev.slice(0, prev.length - 1);
      } else {
        return [];
      }
    });
  };

  const redo = async () => {
    const data = await getImageData();
    setRedoStack((prev) => {
      if (prev.length > 0) {
        setUndoStack((prev) => [...prev, data]);
        const nextState = prev[prev.length - 1];
        currentStateRef.current = nextState;
        setEditState(() => nextState);
        reloadImages(nextState);
        return prev.slice(0, prev.length - 1);
      } else {
        return [];
      }
    });
  };

  const reloadImages = (state?: IImageState, image?: string) => {
    if (!fabricCanvasRef.current || !item) return;

    const fabricCanvas = fabricCanvasRef.current;
    const objects = fabricCanvas.getObjects();
    objects.forEach((obj: any) => {
      fabricCanvas.remove(obj);
    });
    const data = state ? state : editState;
    const originalImage = data.cropImage || data.originalImage;
    FabricImage.fromURL(originalImage, { crossOrigin: "anonymous" }).then((img) => {
      currentStateRef.current = data;

      img.set({
        selectable: true,
        cornerColor: "black",
        cornerStrokeColor: "black",
        borderColor: "black",
        cornerSize: 12,
        transparentCorners: false,
        left: data.left,
        top: data.top,
        scaleX: data.scaleX || 1,
        scaleY: data.scaleY || 1,
        angle: data.angle || 0,
        // ...data,
      });
      fabricImageRef.current = img;
      fabricCanvas.add(img);
      fabricCanvas.renderAll();
    });
  };

  useImperativeHandle(forwardedRef, () => {
    return {
      undoStack: undoStack,
      redoStack: redoStack,
      undo,
      redo,
      cropImage: handleCrop,
    };
  });

  useLayoutEffect(() => {
    if (selectedEditType === "crop") {
      cropperRef.current?.destroy();
      if (imageRef.current) {
        cropperRef.current = new Cropper(imageRef.current, {
          viewMode: 1,
          dragMode: "move",
          crop(event) {
            cropperBoxRef.current = {
              cropX: event.detail.x,
              cropY: event.detail.y,
              cropWidth: event.detail.width,
              cropHeight: event.detail.height,
            };
          },
          // ready() {
          //     cropperRef.current?.setCropBoxData({
          //         left: editState?.cropX || 0,
          //         top: editState?.cropY || 0,
          //         width: editState.width,
          //         height: editState.height,
          //     });
          // },
        });
      }
      return;
    } else {
      if (!layerImageRef.current || !fabricCanvasRef || !item) return;

      const fabricCanvas = new Canvas(layerImageRef.current, {
        width: SceneConstant.originalWidth,
        height: item?.imageHeight,
      });

      fabricCanvasRef.current = fabricCanvas;

      reloadImages();

      fabricCanvas.on("object:modified", () => saveState());

      return () => {
        try {
          fabricCanvas.dispose();
          fabricCanvasRef.current = null;
        } catch (error) {
          console.log(error);
        }
      };
    }
  }, [selectedEditType, editState.cropImage]);

  const handleCrop = () => {
    if (!cropperRef.current) return;
    const croppedDataUrl = cropperRef.current.getCroppedCanvas().toDataURL();
    setEditState((prev) => {
      const data = {
        ...prev!,
        cropImage: croppedDataUrl,
        ...cropperBoxRef.current,
        left: editState.left + cropperBoxRef.current.cropX!,
        top: editState.top + cropperBoxRef.current.cropY!,
        width: cropperBoxRef.current.cropWidth!,
        height: cropperBoxRef.current.cropHeight!,
      };
      saveState(data);
      return data;
    });

    // FabricImage.fromURL(croppedDataUrl , { crossOrigin: "anonymous" }).then((img) => {
    //     img.scaleToWidth(300);
    //     img.scaleToHeight(300);
    //     img.set({ left: 50, top: 50 });

    //     fabricCanvas.clear();
    //     fabricCanvas.add(img);
    //     fabricCanvas.renderAll();
    // });
  };

  return (
    <div className="overflow-hidden relative w-full h-full">
      <div
        className="overflow-hidden relative border"
        id={boxId}
        style={{
          width: SceneConstant.originalWidth,
          height: item?.imageHeight,
        }}
      >
        <div
          className="absolute"
          style={{
            display: selectedEditType === "crop" ? "block" : "none",
            left: editState.left,
            top: editState.top,
            transformOrigin: "top left",
            rotate: `${editState.angle || 0}deg`,
          }}
        >
          <img
            ref={imageRef}
            src={editState.cropImage || editState.image}
            alt="Crop me"
            style={{
              maxWidth: editState.cropWidth
                ? editState.cropWidth * (editState.scaleX || 1)
                : editState.width * (editState.scaleX || 1),
              height: editState.cropHeight
                ? editState.cropHeight * (editState.scaleY || 1)
                : editState.height * (editState.scaleY || 1),
              padding: 0,
            }}
          />
        </div>
      </div>
      <div
        className="absolute top-0 left-0 bg-white overflow-hidden"
        style={{
          width: SceneConstant.originalWidth,
          height: item?.imageHeight,
          display: selectedEditType === "crop" ? "none" : "block",
        }}
      >
        <canvas ref={layerImageRef} />
      </div>
    </div>
  );
};

EditArea.displayName = "EditArea";

export default EditArea;

export interface IImageState {
  left: number;
  top: number;
  width: number;
  height: number;
  scaleX?: number;
  scaleY?: number;
  angle: number;
  originalImage: string;
  cropImage?: string;
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  finishImage?: string;
  image?: string;
  imageCenterPoint?: { x: number; y: number };
}

export interface IEditAreaRef {
  undoStack: IImageState[];
  redoStack: IImageState[];
  undo: () => void;
  redo: () => void;
  cropImage: () => void;
}
