import axios from "axios";
import Cropper from "cropperjs";
import * as fabric from "fabric";
import html2canvas from "html2canvas-pro";
import { useRouter } from "next/router";
import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { v4 } from "uuid";
import ModalSelectSketch from "./ModalSelectSketch";
import { SketchImage } from "@/app/API/AIChapterService3.type";
import { AiWebtoonContentImageServerType, EAiFrameImageSizeType } from "@/app/constants/enumBE";
import { useAppDispatch } from "@/app/hooks/common";
import { TEditType } from "../../modal-edit-bubble3/ModalEditBubble";
import { SceneConstant } from "@/app/constants/scene";
import { FileService } from "@/app/API/FileService";
import { exportUrlImage } from "@/app/utils/utils";
import { AIChapterService3 } from "@/app/API/AIChapterService3";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";

const { Canvas, FabricImage } = fabric;
interface EditImageSketchProps {
  onClose: () => void;
  cutId: number;
  listSketchImage: SketchImage[];
  sketchModalType: EAiFrameImageSizeType.CONTROLNET_CANNY | EAiFrameImageSizeType.CONTROLNET_DEPTH;
}
const editOptions = [
  { value: "resize", label: "Resize - Location - Rotate" },
  { value: "crop", label: "Crop" },
];
const EditImageSketch: React.FC<EditImageSketchProps> = ({
  onClose,
  cutId,
  listSketchImage,
  sketchModalType,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { idStory3 } = router.query;
  const editAreaRef = useRef<IEditAreaRef>();
  const [undoStack, setUndoStack] = useState<IImageState[]>([]);
  const [redoStack, setRedoStack] = useState<IImageState[]>([]);
  const [editState, setEditState] = useState<IImageState>();

  const layerImageSketchRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const fabricImageRef = useRef<fabric.Image | null>(null);
  const currentStateRef = useRef<IImageState | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<Cropper | null>(null);
  const cropperBoxRef = useRef<Partial<IImageState>>({});
  const boxId = v4();
  const [selectedEditType, setSelectedEditType] = useState<TEditType>("resize");

  const [isModalOpenSelectImage, setIsModalOpenSelectImage] = useState(false);
  const [selectedSketchImage, setSelectedSketchImage] = useState<SketchImage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExport, setIsExport] = useState(false);
  const handleOpenModal = () => {
    setIsModalOpenSelectImage(true);
  };
  const handleCloseModal = () => {
    setIsModalOpenSelectImage(false);
  };
  const handleSelectImage = (image: SketchImage) => {
    setSelectedSketchImage(image);
  };
  // const handleCrop = () => {
  //     editAreaRef.current?.cropImage();
  // };

  useEffect(() => {
    if (!selectedSketchImage) return;

    // Update editState with the selected image's dimensions and properties
    setEditState({
      left: 0,
      top: 0,
      width: selectedSketchImage?.imageWidth || SceneConstant.originalWidth,
      height: selectedSketchImage?.imageHeight || SceneConstant.originalHeight,
      angle: 0,
      originalImage: selectedSketchImage?.image,
      cropX: 0,
      cropY: 0,
      cropWidth: selectedSketchImage?.imageWidth || SceneConstant.originalWidth,
      cropHeight: selectedSketchImage?.imageHeight || SceneConstant.originalHeight,
      finishImage: selectedSketchImage?.image,
    });

    // Reload images on the canvas
  }, [selectedSketchImage]);

  const getImageData = async () => {
    const image = fabricImageRef.current;
    const imageUrl = await getImage();

    const currentState = currentStateRef.current || editState;

    return {
      left: image?.left ?? currentState?.left,
      top: image?.top ?? currentState?.top,
      width: image?.width ?? currentState?.width,
      height: image?.height ?? currentState?.height,
      scaleX: image?.scaleX ?? currentState?.scaleX,
      scaleY: image?.scaleY ?? currentState?.scaleY,
      angle: image?.angle ?? currentState?.angle,
      image: currentState?.image,
      cropImage: currentState?.cropImage,
      cropX: currentState?.cropX,
      cropY: currentState?.cropY,
      cropWidth: currentState?.cropWidth,
      cropHeight: currentState?.cropHeight,
      finishImage: imageUrl,
      originalImage: currentState?.originalImage,
      frameWidth: currentState?.frameWidth,
      frameHeight: currentState?.frameHeight,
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
      ctx.translate(editState?.left || 0, editState?.top || 0);
      ctx.rotate(((editState?.angle || 0) * Math.PI) / 180);
      ctx.scale(editState?.scaleX || 1, editState?.scaleY || 1);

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
    setUndoStack((prevUndo) => {
      const currentState = currentStateRef.current;
      return currentState ? [...prevUndo, currentState] : prevUndo;
    });
    setEditState((prev) => ({ ...prev, ...data }));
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
    if (!fabricCanvasRef.current || !selectedSketchImage) return;

    const fabricCanvas = fabricCanvasRef.current;
    const objects = fabricCanvas.getObjects();
    objects.forEach((obj: any) => {
      fabricCanvas.remove(obj);
    });

    const data = state ? state : editState;
    const originalImage = data?.cropImage || selectedSketchImage.image;
    if (!originalImage) {
      return;
    }

    // Load the image into the Fabric.js canvas
    FabricImage.fromURL(originalImage, { crossOrigin: "anonymous" }).then((img) => {
      currentStateRef.current = data || null;

      img.set({
        selectable: true,
        cornerColor: "black",
        cornerStrokeColor: "black",
        borderColor: "black",
        cornerSize: 12,
        transparentCorners: false,
        left: data?.left || 0,
        top: data?.top || 0,
        scaleX: data?.scaleX || 1,
        scaleY: data?.scaleY || 1,
        angle: data?.angle || 0,
        // ...data,
      });
      fabricImageRef.current = img;
      fabricCanvas.add(img);
      fabricCanvas.renderAll();
    });
  };

  const handleTransform = (
    newLeft: number,
    newTop: number,
    newWidth: number,
    newHeight: number,
    newAngle: number
  ) => {
    setEditState((prev) => ({
      ...prev!,
      left: newLeft,
      top: newTop,
      width: newWidth,
      height: newHeight,
      angle: newAngle,
    }));
    saveState();
  };

  useImperativeHandle(editAreaRef, () => {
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
          autoCrop: isExport ? false : true,
          background: false,
          responsive: true,
          restore: false,
          modal: isExport ? false : true,
          guides: isExport ? false : true,
          highlight: isExport ? false : true,
          cropBoxMovable: isExport ? false : true,
          cropBoxResizable: isExport ? false : true,
          toggleDragModeOnDblclick: false,
          crop(event: any) {
            cropperBoxRef.current = {
              cropX: event.detail.x,
              cropY: event.detail.y,
              cropWidth: event.detail.width,
              cropHeight: event.detail.height,
            };
          },
        });
      }
    }
  }, [selectedEditType, editState, isExport]);

  useLayoutEffect(() => {
    if (selectedEditType !== "crop") {
      if (!layerImageSketchRef.current || !fabricCanvasRef || !selectedSketchImage) return;

      const fabricCanvas = new Canvas(layerImageSketchRef.current, {
        width: selectedSketchImage?.imageWidth,
        height: selectedSketchImage?.imageHeight,
      });

      fabricCanvasRef.current = fabricCanvas;

      reloadImages();

      fabricCanvas.on("object:modified", (evt) => {
        saveState();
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
  }, [selectedEditType, editState]);

  useEffect(() => {
    currentStateRef.current = editState || null;
  }, [editState]);

  useEffect(() => {
    currentStateRef.current = editState || null;
  }, []);

  const handleCrop = () => {
    if (!cropperRef.current) return;
    const croppedDataUrl = cropperRef.current.getCroppedCanvas()?.toDataURL();
    setEditState((prev) => {
      const data = {
        ...prev!,
        cropImage: croppedDataUrl,
        ...cropperBoxRef.current,
        // left: cropperBoxRef.current.cropX!,
        // top: cropperBoxRef.current.cropY!,
        // width: cropperBoxRef.current.cropWidth!,
        // height: cropperBoxRef.current.cropHeight!,
        // cropX: 0,
        // cropY: cropperBoxRef.current.cropY!,
        cropX: 0,
        cropY: 0,
        // scaleX: 1,
        // scaleY: 1,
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

  const handleSave = async () => {
    setIsLoading(true);
    setIsExport(true);

    // Hide controls
    if (fabricImageRef.current) {
      fabricImageRef.current.set({
        selectable: false,
        hasControls: false,
        hasBorders: false,
      });
      fabricCanvasRef.current?.renderAll();
    }

    setTimeout(async () => {
      try {
        // export url image
        const editSketch = document.getElementById("img-edit") as HTMLElement;
        const imagesEdit = editSketch.querySelectorAll("img");
        imagesEdit.forEach((img) => {
          img.crossOrigin = "anonymous";
        });
        const scaleFactor = 1; // Adjust this value as needed

        const editSketchUrl = await exportUrlImage(editSketch, "jpg", scaleFactor.toString());
        if (editSketchUrl) {
          const editBlob = await fetch(editSketchUrl).then((response) => response.blob());
          const editSketchFile = new File([editBlob], "EditImage.jpg", {
            type: "image/jpg",
          });
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(editSketchFile);

          const responses = (
            await Promise.all(
              Array.from(dataTransfer.files || []).map(async (file) => {
                try {
                  const { data } = await FileService.uploadContentImage({
                    file,
                    server: AiWebtoonContentImageServerType.AI_SERVER,
                  });
                  return data?.data?.publicUrl;
                } catch (err) {
                  console.error("Upload failed", file.name, err);
                  return null;
                }
              })
            )
          ).filter((res): res is NonNullable<typeof res> => res !== null);

          const maskImageLink = responses[0];
          // save image to db
          const resSave = await AIChapterService3.saveSketchImage(cutId, {
            images: [
              {
                image: maskImageLink,
                imageWidth: selectedSketchImage?.imageWidth ?? 0,
                imageHeight: selectedSketchImage?.imageHeight ?? 0,
              },
            ],
            imageSizeType: sketchModalType,
          });
          if (resSave) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Success",
                description: "Save image success",
                type: "success",
              })
            );
          }
        }
      } catch (error) {
        console.log(error);
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Save failed",
              type: "danger",
            })
          );
        }
      } finally {
        // Show controls again
        if (fabricImageRef.current) {
          fabricImageRef.current.set({
            selectable: true,
            hasControls: true,
            hasBorders: true,
          });
          fabricCanvasRef.current?.renderAll();
        }

        setIsLoading(false);
        setIsExport(false);
      }
    }, 100);
  };

  const handleCancel = () => {
    onClose();
  };
  return (
    <div>
      <div className="flex gap-5 relative w-full h-full">
        {selectedSketchImage?.image ? (
          <div
            className="border-[1px] border-[#171717/20] relative z-2"
            id="img-edit"
            style={{
              width: selectedSketchImage?.imageWidth,
              height: selectedSketchImage?.imageHeight,
            }}
          >
            <div
              className="absolute"
              style={{
                display: selectedEditType === "crop" ? "block" : "none",
                left: 0,
                top: 0,
                transformOrigin: "top left",
                // rotate: `${editState?.angle}deg`,
              }}
            >
              <img
                ref={imageRef}
                src={editState?.cropImage ? editState?.cropImage : selectedSketchImage?.image}
                alt="Selected Sketch"
                style={{
                  // maxWidth: editState?.cropWidth
                  //     ? editState?.cropWidth * (editState?.scaleX || 1)
                  //     : (editState?.width ?? 0) * (editState?.scaleX || 1),
                  // height: editState?.cropHeight
                  width: (editState?.width ?? 0) * (editState?.scaleX || 1),
                  height: (editState?.height ?? 0) * (editState?.scaleY || 1),
                  rotate: `${editState?.angle}deg`,
                  padding: 0,
                }}
              />
            </div>
            <div
              className="absolute top-0 left-0"
              style={{
                width: selectedSketchImage?.imageWidth,
                height: selectedSketchImage?.imageHeight,
                display: selectedEditType === "crop" ? "none" : "block",
              }}
            >
              <canvas ref={layerImageSketchRef} />
            </div>
          </div>
        ) : (
          <div
            className="border border-[#171717/20] flex items-center justify-center bg-gray-200"
            style={{
              width: SceneConstant.originalWidth,
              height: SceneConstant.originalHeight,
            }}
          >
            <span>No Image</span>
          </div>
        )}

        <div>
          <div className="">
            <Button
              className="btn btn-primary btn-md w-[100px] mb-[10px]"
              onClick={handleOpenModal}
            >
              Select Image
            </Button>
            <SelectBox
              defaultValue={selectedEditType}
              options={editOptions}
              onChange={(value) => setSelectedEditType(value as TEditType)}
              customClassName="text-[14px] !w-[220px] !border-[1px]"
            />
          </div>
          {selectedEditType === "crop" && (
            <Button onClick={handleCrop} className="ml-4">
              Crop
            </Button>
          )}
          {selectedEditType === "resize" && (
            <div className="flex items-center gap-2 mt-2">
              <Button onClick={undo} disabled={undoStack.length === 0} className="ml-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="33"
                  height="21"
                  viewBox="0 0 33 21"
                  fill="none"
                >
                  <rect width="33" height="21" rx="4" fill="black" />
                  <path
                    d="M17 4C15.9492 3.99888 14.9086 4.20527 13.9378 4.60735C12.9671 5.00942 12.0852 5.59926 11.343 6.343L9 4V10H15L12.757 7.757C13.3254 7.18888 14.0021 6.74073 14.7471 6.43916C15.492 6.13759 16.2899 5.98874 17.0934 6.00144C17.897 6.01415 18.6898 6.18814 19.4248 6.51311C20.1598 6.83808 20.8221 7.3074 21.3722 7.8932C21.9224 8.47901 22.3492 9.16937 22.6275 9.92331C22.9057 10.6773 23.0297 11.4794 22.992 12.2822C22.9543 13.0849 22.7557 13.8719 22.408 14.5965C22.0603 15.321 21.5706 15.9683 20.968 16.5L22.291 18C23.5097 16.9252 24.3722 15.5048 24.7638 13.9277C25.1553 12.3507 25.0574 10.6918 24.4829 9.17181C23.9084 7.65181 22.8848 6.34278 21.548 5.4189C20.2113 4.49503 18.6249 4.00011 17 4Z"
                    fill="white"
                  />
                </svg>
              </Button>
              <Button onClick={redo} disabled={redoStack.length === 0} className="ml-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="33"
                  height="21"
                  viewBox="0 0 33 21"
                  fill="none"
                >
                  <rect
                    width="33"
                    height="21"
                    rx="4"
                    transform="matrix(-1 0 0 1 33 0)"
                    fill="black"
                  />
                  <path
                    d="M16 4C17.0508 3.99888 18.0914 4.20527 19.0622 4.60735C20.0329 5.00942 20.9148 5.59926 21.657 6.343L24 4V10H18L20.243 7.757C19.6746 7.18888 18.9979 6.74073 18.2529 6.43916C17.508 6.13759 16.7101 5.98874 15.9066 6.00144C15.103 6.01415 14.3102 6.18814 13.5752 6.51311C12.8402 6.83808 12.1779 7.3074 11.6278 7.8932C11.0776 8.47901 10.6508 9.16937 10.3725 9.92331C10.0943 10.6773 9.97031 11.4794 10.008 12.2822C10.0457 13.0849 10.2443 13.8719 10.592 14.5965C10.9397 15.321 11.4294 15.9683 12.032 16.5L10.709 18C9.4903 16.9252 8.62779 15.5048 8.23624 13.9277C7.84468 12.3507 7.94265 10.6918 8.5171 9.17181C9.09155 7.65181 10.1152 6.34278 11.452 5.4189C12.7887 4.49503 14.3751 4.00011 16 4Z"
                    fill="white"
                  />
                </svg>
              </Button>
            </div>
          )}
        </div>

        {isModalOpenSelectImage && (
          <ModalSelectSketch
            onClose={handleCloseModal}
            isOpen={isModalOpenSelectImage}
            cutId={cutId}
            listSketchImage={listSketchImage}
            onSelectImage={handleSelectImage}
          />
        )}
      </div>
      <div className="flex gap-2 justify-center mt-4">
        <Button
          className="btn btn-primary btn-md w-[100px] mb-[10px]"
          onClick={handleSave}
          disabled={!selectedSketchImage}
        >
          Save
        </Button>
        <Button className="btn btn-primary btn-md w-[100px] mb-[10px]" onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default EditImageSketch;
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
}

export interface IEditAreaRef {
  undoStack: IImageState[];
  redoStack: IImageState[];
  undo: () => void;
  redo: () => void;
  cropImage: () => void;
  getImageData: () => Promise<IImageState>;
}
