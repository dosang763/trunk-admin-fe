import { Cut } from "@/app/API/AIChapterService3.type";
import { EAiWebtoonStory3BorderType } from "@/app/constants/enumBE";
import { SceneConstant } from "@/app/constants/scene";
import { getFabricImageCenter } from "@/app/utils/utils";
import Cropper from "cropperjs";
import * as fabric from "fabric";
import html2canvas from "html2canvas-pro";
import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { v4 } from "uuid";
import { TEditType, TypeTabEditModal } from "./ModalEditBubble";

const { Canvas, FabricImage } = fabric;

interface EditAreaProps {
  forwardedRef?: React.RefObject<IEditAreaRef | undefined>;
  item?: Cut;
  undoStack: IImageState[];
  redoStack: IImageState[];
  selectedEditType: TEditType;
  editState: IImageState;
  setUndoStack: React.Dispatch<React.SetStateAction<IImageState[]>>;
  setRedoStack: React.Dispatch<React.SetStateAction<IImageState[]>>;
  setEditState: React.Dispatch<React.SetStateAction<IImageState | undefined>>;
  isExporting?: boolean;
  selectedTab?: TypeTabEditModal;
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
  isExporting = false,
  selectedTab,
}: EditAreaProps) => {
  const layerImageRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const fabricImageRef = useRef<fabric.Image | null>(null);
  const currentStateRef = useRef<IImageState>(editState);
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);
  const cropperBoxRef = useRef<Partial<IImageState>>({});
  const boxId = v4();

  const getImageData = async () => {
    console.log("getImageData------------");
    const image = fabricImageRef.current;
    const imageUrl = await getImage();
    const currentState = currentStateRef.current || editState;
    const imageCenterPoint = getFabricImageCenter(image);

    return {
      left: image?.left ?? currentState.left,
      top: image?.top ?? currentState.top,
      // width: image?.width ?? currentState.width,
      // height: image?.height ?? currentState.height,
      scaleX: image?.scaleX ?? currentState.scaleX,
      scaleY: image?.scaleY ?? currentState.scaleY,
      angle: image?.angle ?? currentState.angle,
      // image: currentState.image,
      // cropImage: currentState.cropImage,
      // cropX: currentState.cropX,
      // cropY: currentState.cropY,
      // cropWidth: currentState.cropWidth,
      // cropHeight: currentState.cropHeight,
      finishImage: imageUrl,
      originalImage: currentState.originalImage,
      frameWidth: currentState.frameWidth,
      frameHeight: currentState.frameHeight,
      // isCropped: false,
      imageCenterPoint: imageCenterPoint,
      newConfig: {
        ...currentState.newConfig,
        width: image?.width ?? currentState.width,
        height: image?.height ?? currentState.height,
        scaleX: image?.scaleX ?? currentState.scaleX,
        scaleY: image?.scaleY ?? currentState.scaleY,
        rotate: image?.angle ?? currentState.angle,
      },
    } as IImageState;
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
      const dataUrl = resizedCanvas.toDataURL("image/jpeg");
      return dataUrl;
    } else {
      throw new Error("Failed to create canvas context");
    }
  };

  const saveState = async (state?: IImageState) => {
    setRedoStack([]);
    const data = state ? state : await getImageData();
    setUndoStack((prevUndo) => {
      const currentState = currentStateRef.current;
      return currentState ? [...prevUndo, currentState] : prevUndo;
    });
    setEditState((prev) => ({ ...prev, ...data, isEdited: true }));
  };

  const undo = async () => {
    // const data = await getImageData();
    setUndoStack((prev) => {
      if (prev.length > 0) {
        // setRedoStack((prev) => [...prev, data]);
        setRedoStack((redoPrev) => [...redoPrev, currentStateRef.current]);

        const prevState = prev[prev.length - 1];
        currentStateRef.current = prevState;
        setEditState((prev) => {
          // const newData = { ...prev, ...prevState };
          const newData = prevState;
          reloadImages(newData);
          return newData;
        });

        return prev.slice(0, prev.length - 1);
      } else {
        return [];
      }
    });
  };

  const redo = async () => {
    // const data = await getImageData();
    setRedoStack((prev) => {
      if (prev.length > 0) {
        // setUndoStack((prev) => [...prev, data]);
        setUndoStack((prev) => [...prev, currentStateRef.current]);
        const nextState = prev[prev.length - 1];
        currentStateRef.current = nextState;
        setEditState((prev) => {
          // const newData = { ...prev, ...nextState };
          const newData = nextState;
          reloadImages(newData);
          return newData;
        });
        return prev.slice(0, prev.length - 1);
      } else {
        return [];
      }
    });
  };

  const reloadImages = async (state?: IImageState, image?: string) => {
    if (!fabricCanvasRef.current || !item) return;

    const fabricCanvas = fabricCanvasRef.current;
    fabricCanvas.clear();

    const data = state ?? currentStateRef.current ?? editState;
    const originalImage = data.imageEditUrl || data.originalImage;

    FabricImage.fromURL(originalImage, { crossOrigin: "anonymous" }).then((img) => {
      currentStateRef.current = data;

      img.set({
        selectable: !isExporting,
        cornerColor: "black",
        cornerStrokeColor: "black",
        borderColor: "black",
        cornerSize: 12,
        transparentCorners: false,
        left: data.left,
        top: data.top,
        scaleX: data.scaleX ?? 1,
        scaleY: data.scaleY ?? 1,
        angle: data.angle ?? 0,
      });

      const scaledWidth = (img.width ?? 0) * (img.scaleX ?? 1);
      const scaledHeight = (img.height ?? 0) * (img.scaleY ?? 1);
      const borderThickness = editState?.borderWeight || 0;
      const borderColor = editState?.borderColor || "#000000";
      const borderType = editState?.borderType || EAiWebtoonStory3BorderType.NONE;
      const frameHeight = data.frameHeight || 0;
      const frameWidth = 688;

      fabricImageRef.current = img;
      fabricCanvas.add(img);

      if (
        selectedTab !== "edit" &&
        borderType !== EAiWebtoonStory3BorderType.NONE &&
        borderThickness > 0
      ) {
        const borderObjects = generateBorderObjects(
          borderType as EAiWebtoonStory3BorderType,
          scaledWidth,
          scaledHeight,
          borderThickness,
          borderColor,
          frameHeight,
          frameWidth,
          data.top,
          data.left,
          data.angle
        );

        const imageCenterPoint = getFabricImageCenter({
          left: data.left,
          top: data.top,
          scaleX: img.scaleX,
          scaleY: img.scaleY,
          angle: img.angle,
          width: img.width,
          height: img.height,
        });

        const borderGroup = new fabric.Group(borderObjects, {
          left: imageCenterPoint?.x ?? 0,
          top: imageCenterPoint?.y ?? 0,
          angle: img.angle || 0,
          originX: "center",
          originY: "center",
          selectable: false,
          evented: false,
        });

        fabricCanvas.add(borderGroup);
      }
      fabricCanvas.renderAll();
    });
  };

  const createBorderRect = (
    left: number,
    top: number,
    width: number,
    height: number,
    fill: string
  ) => {
    return new fabric.Rect({
      left,
      top,
      width,
      height,
      fill,
      originX: "center",
      originY: "center",
      selectable: false,
      evented: false,
    });
  };

  const generateBorderObjects = (
    borderType: EAiWebtoonStory3BorderType,
    scaledWidth: number,
    scaledHeight: number,
    thickness: number,
    color: string,
    frameHeight: number,
    frameWidth: number,
    top: number,
    left: number,
    angle: number
  ): fabric.Object[] => {
    const halfWidth = scaledWidth / 2;
    const halfHeight = scaledHeight / 2;
    const transparent = "transparent";
    const isDivisibleBy360 = (angle: number) => ((angle % 360) + 360) % 360 === 0;

    const isDisabledBorderLeft = left <= 0 && isDivisibleBy360(angle);
    const isDisabledBorderRight = scaledWidth + left >= frameWidth && isDivisibleBy360(angle);

    const border = (x: number, y: number, w: number, h: number, c: string = color) =>
      createBorderRect(x, y, w, h, c);

    const borderParams = {
      top: [0, Math.round(-halfHeight + thickness / 2) - 0.5, scaledWidth, thickness] as const,
      bottom: [0, Math.round(halfHeight - thickness / 2), scaledWidth, thickness] as const,
      left: [Math.round(-halfWidth + thickness / 2) - 0.5, 0, thickness, scaledHeight] as const,
      right: [Math.round(halfWidth - thickness / 2), 0, thickness, scaledHeight] as const,
    };

    const borderConfig: Record<EAiWebtoonStory3BorderType, fabric.Object[]> = {
      [EAiWebtoonStory3BorderType.FULL]: [
        border(...borderParams.top),
        border(...borderParams.bottom),
        border(...borderParams.left, isDisabledBorderLeft ? transparent : color),
        border(...borderParams.right, isDisabledBorderRight ? transparent : color),
      ],
      [EAiWebtoonStory3BorderType.LEFT]: [
        border(...borderParams.left, isDisabledBorderLeft ? transparent : color),
        border(...borderParams.top, transparent),
        border(...borderParams.bottom, transparent),
        border(...borderParams.right, transparent),
      ],
      [EAiWebtoonStory3BorderType.RIGHT]: [
        border(...borderParams.right, isDisabledBorderRight ? transparent : color),
        border(...borderParams.top, transparent),
        border(...borderParams.left, transparent),
        border(...borderParams.bottom, transparent),
      ],
      [EAiWebtoonStory3BorderType.TOP]: [
        border(...borderParams.top),
        border(...borderParams.bottom, transparent),
        border(...borderParams.left, transparent),
        border(...borderParams.right, transparent),
      ],
      [EAiWebtoonStory3BorderType.BOTTOM]: [
        border(...borderParams.bottom),
        border(...borderParams.top, transparent),
        border(...borderParams.left, transparent),
        border(...borderParams.right, transparent),
      ],
      [EAiWebtoonStory3BorderType.TOP_BOTTOM]: [
        border(...borderParams.top),
        border(...borderParams.bottom),
        border(...borderParams.left, transparent),
        border(...borderParams.right, transparent),
      ],
      [EAiWebtoonStory3BorderType.LEFT_RIGHT]: [
        border(...borderParams.left, isDisabledBorderLeft ? transparent : color),
        border(...borderParams.right, isDisabledBorderRight ? transparent : color),
        border(...borderParams.top, transparent),
        border(...borderParams.bottom, transparent),
      ],
      [EAiWebtoonStory3BorderType.NONE]: [],
    };

    return borderConfig[borderType];
  };

  useImperativeHandle(forwardedRef, () => {
    return {
      undoStack: undoStack,
      redoStack: redoStack,
      undo,
      redo,
      cropImage: handleCrop,
      getImageData,
    };
  });

  useEffect(() => {
    if (selectedEditType === "crop") {
      cropperRef.current?.destroy();
      if (imageRef.current) {
        cropperRef.current = new Cropper(imageRef.current, {
          viewMode: 1,
          dragMode: "none",
          autoCrop: true,
          background: false,
          responsive: true,
          restore: false,
          modal: true,
          guides: true,
          highlight: true,
          cropBoxMovable: true,
          cropBoxResizable: true,
          toggleDragModeOnDblclick: false,
          // data: {
          //     scaleX: editState.scaleX || 1,
          //     scaleY: editState.scaleY || 1,
          // },
          crop(event: any) {
            cropperBoxRef.current = {
              cropX: event.detail.x,
              cropY: event.detail.y,
              cropWidth: event.detail.width,
              cropHeight: event.detail.height,
              scaleX: event.detail.scaleX,
              scaleY: event.detail.scaleY,
              angle: event.detail.rotate,
            };
          },
        });
      }
    }
  }, [selectedEditType, editState]);

  useLayoutEffect(() => {
    if (selectedEditType !== "crop") {
      if (!layerImageRef.current || !fabricCanvasRef || !item) return;

      const fabricCanvas = new Canvas(layerImageRef.current, {
        width: SceneConstant.originalWidth,
        height: editState.frameHeightImageContainer,
      });

      fabricCanvasRef.current = fabricCanvas;

      reloadImages();

      fabricCanvas.on("object:modified", (evt) => {
        if (!isExporting) {
          saveState();
        }
      });

      return () => {
        try {
          fabricCanvas.dispose();
          fabricCanvasRef.current = null;
        } catch (error) {
          console.log(error);
        }
      };
    }
  }, [
    selectedEditType,
    isExporting,
    selectedTab,
    editState.borderColor,
    editState.borderWeight,
    editState.borderType,
    editState.frameHeightImageContainer,
  ]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const fabricCanvas = fabricCanvasRef.current;
      if (!fabricCanvas) return;
      const canvasElement = fabricCanvas.upperCanvasEl;

    // If the click is NOT inside the canvas
      if (!canvasElement.contains(e.target as Node)) {
        fabricCanvas.discardActiveObject();
        fabricCanvas.renderAll();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    // Cleanup khi component unmount
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [fabricCanvasRef]);

  useEffect(() => {
    currentStateRef.current = editState;
  }, [editState]);

  const handleCrop = async () => {
    if (!cropperRef.current) return;

    const croppedDataUrl = cropperRef.current.getCroppedCanvas()?.toDataURL();
    if (cropperBoxRef.current) {
      setEditState((prev) => {
        const data = {
          ...prev,
          imageEditUrl: croppedDataUrl,
          cropX: 0,
          cropY: 0,
          width: cropperBoxRef.current.cropWidth,
          height: cropperBoxRef.current.cropHeight,
          cropWidth: cropperBoxRef.current.cropWidth,
          cropHeight: cropperBoxRef.current.cropHeight,
          left: 0,
          top: 0,
          angle: 0,

          newConfig: {
            ...prev?.newConfig,
            cropX: (prev?.newConfig?.cropX || 0) + (cropperBoxRef.current.cropX || 0),
            cropY: (prev?.newConfig?.cropY || 0) + (cropperBoxRef.current.cropY || 0),
            cropWidth: cropperBoxRef.current.cropWidth,
            cropHeight: cropperBoxRef.current.cropHeight,
          },

          isEdited: true,
          isCropped: true,
        } as IImageState;
        saveState(data);
        return data;
      });
    }
  };

  return (
    <div className="relative w-full h-full">
      <div
        id={boxId}
        style={{
          width: SceneConstant.originalWidth,
          height: editState.frameHeightImageContainer ?? SceneConstant.originalHeight,
        }}
      >
        <div
          className="absolute"
          style={{
            display: selectedEditType === "crop" ? "block" : "none",
            top: 0,
            left: 0,
            transformOrigin: "top left",
          }}
        >
          <img
            ref={imageRef}
            src={editState.imageEditUrl || editState.originalImage}
            alt="Crop me"
            style={{
              width: editState.width * (editState.scaleX || 1),
              height: editState.height * (editState.scaleY || 1),
              rotate: `${editState.angle}deg`,
              padding: 0,
            }}
          />
        </div>
      </div>
      <div
        className="absolute top-0 left-0 overflow-hidden"
        style={{
          width: SceneConstant.originalWidth,
          height: editState.frameHeightImageContainer || SceneConstant.originalHeight,
          display: selectedEditType === "crop" ? "none" : "block",
        }}
      >
        <canvas ref={layerImageRef} className="canvas-edit-image-layer" />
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
  image?: string;
  cropImage?: string;
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  finishImage?: string;
  frameWidth?: number;
  frameHeight?: number;
  imageEditUrl?: string;
  newConfig?: INewConfig;
  isEdited?: boolean;
  isCropped?: boolean;
  imageCenterPoint?: { x: number; y: number };
  borderType?: string;
  borderColor?: string;
  borderWeight?: number;
  frameWidthImageContainer?: number;
  frameHeightImageContainer?: number;
}

export interface INewConfig {
  scaleX?: number;
  scaleY?: number;
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  image1?: string;
  image2?: string;
  width?: number;
  height?: number;
  imageCenterPointX?: number;
  imageCenterPointY?: number;
  rotate?: number;
  topLeft?: number[] | null;
  bottomRight?: number[] | null;
  imageCenterPoint?: { x: number; y: number };
}

export interface IEditAreaRef {
  undoStack: IImageState[];
  redoStack: IImageState[];
  undo: () => void;
  redo: () => void;
  cropImage: () => void;
  getImageData: () => Promise<IImageState>;
}
