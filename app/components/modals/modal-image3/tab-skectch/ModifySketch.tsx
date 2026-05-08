import { AIChapterService3 } from "@/app/API/AIChapterService3";
import {
  Character3,
  EAiBaseModelInpaintType,
  IResGetSketchImageByUuid,
  SketchImage,
} from "@/app/API/AIChapterService3.type";
import { FileService } from "@/app/API/FileService";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import SelectMultiple from "@/app/components/bases/SelectMultiple";
import BrushIcon from "@/app/components/icons/BrushIcon";
import EraserIcon from "@/app/components/icons/EraserIcon";
import { BASE_MODEL_OPTIONS } from "@/app/constants/constant";
import { AiWebtoonContentImageServerType, EAiFrameImageSizeType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import axios from "axios";
import classNames from "classnames";
import * as fabric from "fabric";
import { Canvas, FabricImage } from "fabric";
import React, { useCallback, useEffect, useRef, useState } from "react";
import ModalSelectSketch from "./ModalSelectSketch";

interface ModifySketchProps {
  onClose: () => void;
  cutId: number;
  listCharacter: Character3[];
  isOpen: boolean;
  fetchListFrame: () => Promise<void>;
  listSketchImage: SketchImage[];
  sketchModalType: EAiFrameImageSizeType.CONTROLNET_CANNY | EAiFrameImageSizeType.CONTROLNET_DEPTH;
}

const ModifySketch: React.FC<ModifySketchProps> = ({
  onClose,
  cutId,
  listCharacter,
  isOpen,
  listSketchImage,
  sketchModalType,
}) => {
  const dispatch = useAppDispatch();
  const [selectedSketchImage, setSelectedSketchImage] = useState<SketchImage | null>(null);

  const canvasOriginRef = useRef<HTMLCanvasElement>(null);
  const fabricOriginRef = useRef<fabric.Canvas | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const canvasInpaintRef = useRef<HTMLCanvasElement>(null);
  const fabricInpaintRef = useRef<fabric.Canvas | null>(null);

  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [brushSize, setBrushSize] = useState(10);
  const [brushColor, setBrushColor] = useState("#000000");
  const toolRef = useRef<"inpaint" | "brush" | "eraser">("inpaint");
  const [tool, setTool] = useState<"inpaint" | "brush" | "eraser">("inpaint");
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const inpaintColor = "#000000";
  const eraserColor = "#FFFFFF";
  const brushColorRef = useRef(brushColor);
  const [srcImg, setSrcImg] = useState<string | null>(selectedSketchImage?.image || null);

  const srcImgRef = useRef<string | null>(selectedSketchImage?.image || null);
  const [selectedCharacters, setSelectedCharacters] = useState<Character3[]>([]);
  const [selectedModel, setSelectedModel] = useState<EAiBaseModelInpaintType>(
    EAiBaseModelInpaintType.FLUX_NORMAL
  );

  const [isModalOpenSelectImage, setIsModalOpenSelectImage] = useState(false);

  const [hasDrawn, setHasDrawn] = useState(false);

  const [inpaintedImageUuid, setInpaintedImageUuid] = useState<string | null>(null);
  const [inpaintedImage, setInpaintedImage] = useState<IResGetSketchImageByUuid | null>(null);
  const intervalIdRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    toolRef.current = "inpaint";
    // setBrushColor("#000000");
    brushColorRef.current = inpaintColor;
    setTool("inpaint");
    setBrushSize(50);
    setPrompt("");
    setIsLoading(false);
  }, [isOpen]);

  useEffect(() => {
    setSrcImg(selectedSketchImage?.image || null);
  }, [selectedSketchImage]);

  useEffect(() => {
    srcImgRef.current = selectedSketchImage?.image || null;
  }, [selectedSketchImage]);

  useEffect(() => {
    if (
      isOpen &&
      srcImg &&
      canvasInpaintRef.current &&
      canvasRef.current &&
      canvasOriginRef.current
    ) {
      setIsLoading(true);
      fabricInpaintRef.current = new Canvas(canvasInpaintRef.current);
      const fabricInpaintImage = fabricInpaintRef.current;
      fabricRef.current = new Canvas(canvasRef.current);
      const fabricImage = fabricRef.current;
      fabricOriginRef.current = new Canvas(canvasOriginRef.current);
      const fabricOriginImage = fabricOriginRef.current;

      FabricImage.fromURL(srcImg + "?clear" + new Date().getTime(), {
        crossOrigin: "anonymous",
      })
        .then((img: any) => {
          const imgWidth = img.width || 0;
          const imgHeight = img.height || 0;
          const aspectRatio = imgWidth / imgHeight;
          const maxWidth = 688;

          let newWidth, newHeight;
          if (imgWidth > maxWidth) {
            newWidth = maxWidth;
            newHeight = newWidth / aspectRatio;
          } else {
            newWidth = imgWidth;
            newHeight = imgHeight;
          }

          fabricImage.isDrawingMode = true;
          fabricImage.freeDrawingBrush = new fabric.PencilBrush(fabricImage);
          fabricImage.freeDrawingBrush.color = brushColor;
          fabricImage.freeDrawingBrush.width = brushSize;

          fabricInpaintImage.isDrawingMode = true;
          fabricInpaintImage.freeDrawingBrush = new fabric.PencilBrush(fabricInpaintImage);
          fabricInpaintImage.freeDrawingBrush.color = inpaintColor;
          fabricInpaintImage.freeDrawingBrush.width = brushSize;

          setCanvasSize({ width: newWidth, height: newHeight });

    // Adjust image scale without changing canvas size
          img.set({
            scaleX: newWidth / imgWidth,
            scaleY: newHeight / imgHeight,
            originX: "left",
            originY: "top",
          });

          fabricOriginImage.add(img);
          fabricOriginImage.renderAll();
          fabricInpaintImage.renderAll();
          fabricImage.renderAll();
        })
        .finally(() => {
          handleInpaint();
          setIsLoading(false);
        });

      fabricInpaintImage.on("path:created", function (opt) {
        setHasDrawn(true);
        if (toolRef.current === "eraser") {
          opt.path.globalCompositeOperation = "destination-out";
        } else if (toolRef.current === "inpaint") {
          opt.path.globalCompositeOperation = "source-over";
          opt.path.stroke = inpaintColor;
        } else if (toolRef.current === "brush") {
          return;
        }
        fabricInpaintImage.renderAll();
      });

      fabricInpaintImage.on("object:removed", function () {
        if (fabricInpaintImage.getObjects().length === 0) {
          setHasDrawn(false);
        }
      });

      // Cleanup function
      return () => {
        fabricOriginRef.current?.dispose();
        fabricOriginRef.current = null;
        fabricRef.current?.dispose();
        fabricRef.current = null;
        fabricInpaintRef.current?.dispose();
        fabricInpaintRef.current = null;
      };
    }
  }, [isOpen, srcImg]);

  useEffect(() => {
    if (fabricInpaintRef.current && fabricRef.current && fabricOriginRef.current) {
      const fabricInpaintImage = fabricInpaintRef.current;
      const fabricImage = fabricRef.current;
      const fabricOriginImage = fabricOriginRef.current;
      fabricOriginImage.setDimensions({ width: canvasSize.width, height: canvasSize.height });
      fabricInpaintImage.setDimensions({
        width: canvasSize.width,
        height: canvasSize.height,
      });
      fabricImage.setDimensions({ width: canvasSize.width, height: canvasSize.height });
    }
  }, [canvasSize]);

  const brushSizeRef = useRef(10);

  const handleBrushSizeChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const size = parseInt(event.target.value, 10);

    brushSizeRef.current = size;

    if (fabricRef.current?.freeDrawingBrush) {
      fabricRef.current.freeDrawingBrush.width = size;
    }

    if (fabricInpaintRef.current?.freeDrawingBrush) {
      fabricInpaintRef.current.freeDrawingBrush.width = size;
    }
    setBrushSize(size);
  }, []);

  const handleEraser = () => {
    if (!fabricRef.current?.freeDrawingBrush) return;
    const boxBrush = document.querySelector(".canvas.brush") as HTMLElement;
    if (boxBrush) boxBrush.style.pointerEvents = "none";
    const boxInpaint = document.querySelector(".canvas.inpaint") as HTMLElement;
    if (boxInpaint) boxInpaint.style.pointerEvents = "all";

    toolRef.current = "eraser";
    setTool("eraser");
    fabricRef.current.freeDrawingBrush.color = eraserColor;
  };

  const handleInpaint = () => {
    if (!fabricInpaintRef.current?.freeDrawingBrush) return;
    const boxBrush = document.querySelector(".canvas.brush") as HTMLElement;
    if (boxBrush) boxBrush.style.pointerEvents = "none";
    const boxInpaint = document.querySelector(".canvas.inpaint") as HTMLElement;
    if (boxInpaint) boxInpaint.style.pointerEvents = "all";

    toolRef.current = "inpaint";
    setTool("inpaint");
    fabricInpaintRef.current.freeDrawingBrush.color = inpaintColor;
  };

  const handleBrush = () => {
    if (!fabricRef.current?.freeDrawingBrush) return;
    const boxBrush = document.querySelector(".canvas.brush") as HTMLElement;
    if (boxBrush) boxBrush.style.pointerEvents = "default";
    const boxInpaint = document.querySelector(".canvas.inpaint") as HTMLElement;
    if (boxInpaint) boxInpaint.style.pointerEvents = "none";

    toolRef.current = "brush";
    setTool("brush");
    fabricRef.current.freeDrawingBrush.color = brushColor;
  };

  const exportOriginalImage = () => {
    const scale = window.devicePixelRatio || 1;
    if (!canvasOriginRef.current || !canvasRef.current) return;

    const imgWidth = canvasSize.width;
    const imgHeight = canvasSize.height;

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = imgWidth * scale; // Scale the canvas width
    tempCanvas.height = imgHeight * scale; // Scale the canvas height

    const tempContext = tempCanvas.getContext("2d");
    if (!tempContext) return;

    // Disable image smoothing for sharper images
    tempContext.imageSmoothingEnabled = false;

    // Scale the context to account for the device pixel ratio
    tempContext.scale(scale, scale);

    // Draw the images at their original size
    tempContext.drawImage(canvasOriginRef.current, 0, 0, imgWidth, imgHeight);
    tempContext.drawImage(canvasRef.current, 0, 0, imgWidth, imgHeight);

    // Create a new canvas to draw the final image at the original size
    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = imgWidth;
    finalCanvas.height = imgHeight;
    const finalContext = finalCanvas.getContext("2d");
    if (!finalContext) return;

    // Draw the scaled image back to the original size
    finalContext.drawImage(tempCanvas, 0, 0, imgWidth, imgHeight);

    return finalCanvas.toDataURL("image/png");
  };

  const exportMaskLayerImage = () => {
    if (!canvasInpaintRef.current || !fabricInpaintRef.current) return;

    const imgWidth = canvasSize.width;
    const imgHeight = canvasSize.height;

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = imgWidth;
    tempCanvas.height = imgHeight;
    const tempContext = tempCanvas.getContext("2d");
    if (!tempContext) return;

    // Set background to black
    tempContext.fillStyle = "#000000";
    tempContext.fillRect(0, 0, imgWidth, imgHeight);

    // Change the color of the lines to white and apply the eraser
    fabricInpaintRef.current.getObjects().forEach((obj) => {
      if (obj instanceof fabric.Path || obj instanceof fabric.Line) {
        if (obj.globalCompositeOperation === "destination-out") {
          // Keep composite operation for eraser strokes
          obj.set({ stroke: "#FFFFFF" });
        } else {
          obj.set({
            stroke: "#FFFFFF",
            globalCompositeOperation: "source-over",
          });
        }
      }
    });
    fabricInpaintRef.current.renderAll();
    tempContext.drawImage(canvasInpaintRef.current, 0, 0, imgWidth, imgHeight);

    // Reset drawing color
    fabricInpaintRef.current.getObjects().forEach((obj) => {
      if (obj instanceof fabric.Path || obj instanceof fabric.Line) {
        if (obj.globalCompositeOperation === "destination-out") {
          obj.set({ stroke: eraserColor });
        } else {
          obj.set({
            stroke: inpaintColor,
            globalCompositeOperation: "source-over",
          });
        }
      }
    });
    fabricInpaintRef.current.renderAll();

    return tempCanvas.toDataURL("image/png");
  };
  const handleInpaintImage = async () => {
    const originalBase64 = exportOriginalImage()?.replace("data:image/png;base64,", "");
    const maskBase64 = exportMaskLayerImage()?.replace("data:image/png;base64,", "");
    if (!originalBase64 || !maskBase64) return;
    setInpaintedImage(null); // Reset inpaintedImage to trigger "Generating" state
    if (!cutId) return;

    // Convert maskBase64 to Blob
    const maskBlob = await fetch(`data:image/png;base64,${maskBase64}`).then((res) => res.blob());
    const maskFile = new File([maskBlob], "mask.png", { type: "image/png" });

    // Create DataTransfer object and add the file
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(maskFile);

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

    try {
      const res = await AIChapterService3.inpaintSketchImage3(cutId, {
        prompt,
        originImage: srcImg || "",
        maskImage: maskImageLink,
        characterUuids: selectedCharacters.map((p) => p.uuid),
        baseModel: selectedModel,
      });
      console.log(res);
      const uuid = res?.data?.data?.uuid;
      setInpaintedImageUuid(uuid);
      setIsLoading(true);

      const intervalId = setInterval(async () => {
        try {
          const sketchData = await AIChapterService3.getSketchImageByUuid(uuid);
          if (sketchData?.data?.image) {
            setInpaintedImage(sketchData.data);
            clearInterval(intervalId);
            setIsLoading(false);
          }
        } catch (error) {
          console.error("Error fetching Controlnet Canny image:", error);
        }
      }, 3000); // Poll every 3 seconds
      intervalIdRef.current = intervalId; // Store the interval ID
      setTimeout(() => {
        clearInterval(intervalId);
        if (isLoading) {
          setIsLoading(false);
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Generation timed out",
              type: "danger",
            })
          );
        }
      }, 15 * 60_000);
    } catch (error) {
      console.log(error);
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Inpaint failed",
            type: "danger",
          })
        );
      }
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!inpaintedImageUuid) return;
    const image = inpaintedImage?.image;
    if (!image) return;
    try {
      const res = await AIChapterService3.saveSketchImage(cutId, {
        images: [
          {
            image,
            imageHeight: inpaintedImage.imageHeight,
            imageWidth: inpaintedImage.imageWidth,
          },
        ],
        imageSizeType: sketchModalType,
      });
      if (res) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description: "Save successfully",
            type: "success",
          })
        );
      }
    } catch (error) {
      console.log(error);
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message?.message,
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
    }
  };
  const handleCharacterChange = useCallback(
    (values: (string | number)[], e: React.MouseEvent) => {
      setSelectedCharacters(listCharacter.filter((p) => values.includes(p.uuid)));
    },
    [listCharacter]
  );
  const handleOpenModal = () => {
    setIsModalOpenSelectImage(true);
  };
  const handleCloseModal = () => {
    setIsModalOpenSelectImage(false);
  };
  const handleSelectImage = (image: SketchImage) => {
    setSelectedSketchImage(image);
    setInpaintedImage(null);
    setInpaintedImageUuid(null);
    setHasDrawn(false);
    setIsLoading(false);
    setSelectedCharacters([]);
  };
  const handleStopInpaint = async () => {
    setIsLoading(true);
    try {
      if (inpaintedImageUuid) {
        await AIChapterService3.stopInpaintSketchImage(inpaintedImageUuid);
        setInpaintedImageUuid(null);
        setInpaintedImage(null);
        if (intervalIdRef.current) {
          clearInterval(intervalIdRef.current); // Clear the interval
          intervalIdRef.current = null; // Reset the ref
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false); // Reset isLoading to false after stopping
    }
  };

  useEffect(() => {
    if (inpaintedImage) {
      // Clear the drawing canvas once the inpainted image is available
      if (fabricInpaintRef.current) {
        fabricInpaintRef.current.clear();
        fabricInpaintRef.current.renderAll();
      }
    }
  }, [inpaintedImage]);

  return (
    <div className="flex flex-col gap-2">
      <div className="p-3 flex items-center justify-center gap-2">
        <Button
          className="btn btn-primary btn-md w-[100px]"
          onClick={handleOpenModal}
          disabled={isLoading}
        >
          Select Image
        </Button>
        <Button
          className={classNames("btn btn-md flex items-center  py-2 px-4  gap-2 ", {
            "font-semibold btn-primary": tool === "inpaint",
          })}
          onClick={handleInpaint}
        >
          <BrushIcon className="w-[23px] h-[23px]" />
          Brush
        </Button>
        <Button
          className={classNames("btn btn-md flex items-center text-left py-2 px-4  gap-2 ", {
            "font-semibold btn-primary": tool === "eraser",
          })}
          onClick={handleEraser}
        >
          <EraserIcon className="w-[23px] h-[23px]" /> Eraser
        </Button>

        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <label htmlFor="width" className="mr-2">
              Size:
            </label>
            <input
              type="range"
              min="1"
              max="50"
              value={brushSize}
              onChange={handleBrushSizeChange}
              className="py-1 w-20"
            />
          </div>
        </div>
        {/* Add more edit tools here */}
      </div>
      <div className="">
        <div className="flex justify-center items-center  overflow-auto gap-2">
          <div className="flex flex-col">
            {inpaintedImage?.image && <p className="font-bold mb-2">Original:</p>}

            <div className="relative w-fit h-fit border">
              <div className="absolute z-0 left-0 top-0">
                <canvas
                  ref={canvasOriginRef}
                  width={canvasSize.width || 300}
                  height={canvasSize.height || 300}
                  className="absolute top-0 left-0 z-10"
                />
              </div>
              <div className="absolute z-1 left-0 top-0">
                <canvas
                  ref={canvasRef}
                  width={canvasSize.width || 300}
                  height={canvasSize.height || 300}
                  className="absolute top-0 left-0 z-10"
                />
              </div>

              <div className="canvas inpaint relative z-2" style={{ pointerEvents: "none" }}>
                <canvas
                  ref={canvasInpaintRef}
                  width={canvasSize.width || 300}
                  height={canvasSize.height || 300}
                  className="absolute top-0 left-0 z-10 opacity-60"
                />
              </div>
              {srcImg ? (
                <>
                  <div>
                    <img
                      src={srcImg}
                      alt="Source"
                      className="absolute top-0 left-0 z-0"
                      style={{
                        width: canvasSize.width,
                        height: canvasSize.height,
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center w-[300px] h-[300px] bg-gray-200">
                  <span>No Image</span>
                </div>
              )}
            </div>
          </div>
          {inpaintedImageUuid && (
            <div className="flex flex-col">
              {inpaintedImage?.image && <p className="font-bold mb-2">Result:</p>}
              <div className="relative border">
                {inpaintedImage ? (
                  <div>
                    <img
                      src={inpaintedImage.image}
                      alt="Source"
                      style={{
                        width: inpaintedImage.imageWidth,
                        height: inpaintedImage.imageHeight,
                      }}
                    />
                  </div>
                ) : (
                  <div
                    className="flex items-center justify-center  bg-gray-200"
                    style={{
                      width: canvasSize.width,
                      height: canvasSize.height,
                    }}
                  >
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    <p className="mt-2">Generating</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 max-w-[688px] mx-auto">
          <div className="flex items-center gap-2">
            <SelectBox
              customClassName="text-[14px] w-[250px] !border-[1px]"
              options={BASE_MODEL_OPTIONS.map((opt) => ({
                label: opt.label,
                value: opt.value,
              }))}
              defaultValue={selectedModel}
              onChange={(value) => setSelectedModel(value as EAiBaseModelInpaintType)}
              placeholder="Select Model"
            />
            {listCharacter.length > 0 && (
              <SelectMultiple
                options={listCharacter
                  .filter((character) => character.type === "flux")
                  .map((p) => ({
                    label: p.character,
                    value: p.uuid,
                  }))}
                defaultValue={selectedCharacters.map((p) => p.uuid)}
                onChange={(values: (string | number)[], e) => handleCharacterChange(values, e)}
                placeholder="Select Characters"
                customClassName="text-[14px] w-[250px] !border-[1px] mb-1"
              />
            )}
          </div>
          <div className="flex mt-4 flex-col">
            <label>Prompt</label>
            <textarea
              className="border py-1 px-4 h-32"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>
          <div className="flex justify-center mt-4">
            <Button
              onClick={isLoading ? handleStopInpaint : handleInpaintImage}
              className="btn btn-primary px-6 py-2 rounded-lg mr-2"
              disabled={!hasDrawn}
            >
              {isLoading ? "Stop" : "Inpaint"}
            </Button>
            <Button
              onClick={handleSave}
              className="btn btn-primary px-6 py-2 rounded-lg mr-2"
              disabled={!inpaintedImage}
            >
              Save
            </Button>
            <Button onClick={onClose} className="btn btn-secondary px-6 py-2 rounded-lg">
              Cancel
            </Button>
          </div>
        </div>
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
  );
};

export default ModifySketch;
