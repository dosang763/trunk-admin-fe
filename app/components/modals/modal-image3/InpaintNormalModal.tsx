import { AIChapterService3 } from "@/app/API/AIChapterService3";
import { Character3, Cut, EAiBaseModelInpaintType } from "@/app/API/AIChapterService3.type";
import { FileService } from "@/app/API/FileService";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import axios from "axios";
import classNames from "classnames";
import * as fabric from "fabric";
import { Canvas, FabricImage } from "fabric";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";
import SelectBox from "../../bases/SelectBox";
import SelectMultiple from "../../bases/SelectMultiple";
import BrushIcon from "../../icons/BrushIcon";
import EraserIcon from "../../icons/EraserIcon";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";

const BASE_MODEL_OPTIONS = [
  { label: "Flux Normal", value: EAiBaseModelInpaintType.FLUX_NORMAL },
  { label: "Flux Adult", value: EAiBaseModelInpaintType.FLUX_ADULT },
  { label: "SDXL", value: EAiBaseModelInpaintType.SDXL_ADULT },
  { label: "Animagine XL 4.0 opt", value: EAiBaseModelInpaintType.SDXL_4_OPT },
] as const;
interface InpaintNormalModalProps {
  isOpen: boolean;
  onClose: () => void;
  cut?: Cut;
  chapterId?: number;
  listCharacter: Character3[];
  fetchListFrame: () => Promise<void>;
}
const InpaintNormalModal: React.FC<InpaintNormalModalProps> = ({
  isOpen,
  onClose,
  cut,
  listCharacter,
  fetchListFrame,
}) => {
  const dispatch = useAppDispatch();

  const canvasOriginRef = useRef<HTMLCanvasElement>(null);
  const fabricOriginRef = useRef<fabric.Canvas | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const canvasInpaintRef = useRef<HTMLCanvasElement>(null);
  const fabricInpaintRef = useRef<fabric.Canvas | null>(null);
  const [srcImg, setSrcImg] = useState<string>(
    cut?.images[cut.imageIndex]?.finishedImage || cut?.images[cut.imageIndex]?.image || ""
  );

  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [brushSize, setBrushSize] = useState(50);
  const [brushColor, setBrushColor] = useState("#000000");
  const toolRef = useRef<"inpaint" | "brush" | "eraser">("inpaint");
  const [tool, setTool] = useState<"inpaint" | "brush" | "eraser">("inpaint");
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const inpaintColor = "#000000";
  const eraserColor = "#FFFFFF";
  const brushColorRef = useRef(brushColor);
  const srcImgRef = useRef<string>(
    cut?.images[cut.imageIndex]?.finishedImage || cut?.images[cut.imageIndex]?.image || ""
  );
  const [selectedCharacters, setSelectedCharacters] = useState<Character3[]>([]);
  const [selectedModel, setSelectedModel] = useState<EAiBaseModelInpaintType>(
    EAiBaseModelInpaintType.FLUX_NORMAL
  );
  const [hasDrawn, setHasDrawn] = useState(false);
  const [numberOfImages, setNumberOfImages] = useState<string | number>("1");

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
    setSrcImg(
      cut?.images[cut.imageIndex]?.finishedImage || cut?.images[cut.imageIndex]?.image || ""
    );
  }, [cut]);

  useEffect(() => {
    srcImgRef.current =
      cut?.images[cut.imageIndex]?.finishedImage || cut?.images[cut.imageIndex]?.image || "";
  }, [cut]);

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
    const scale = window.devicePixelRatio || 1;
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
    setIsLoading(true);
    if (!cut?.id) return;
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
      const res = await AIChapterService3.inpaintNormal(cut?.id, {
        prompt,
        originImage: srcImg,
        maskImage: maskImageLink,
        characterUuids: selectedCharacters.map((p) => p.uuid),
        baseModel: selectedModel,
        numberOfImages: Number(numberOfImages),
      });
      setSrcImg(res?.data?.image);
      if (res) {
        onClose();
        fetchListFrame();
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
            description: "Inpaint failed",
            type: "danger",
          })
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCharacterChange = useCallback(
    (values: (string | number)[], e: React.MouseEvent) => {
      setSelectedCharacters(listCharacter.filter((p) => values.includes(p.uuid)));
    },
    [listCharacter]
  );

  // Add this effect to clear selected characters when model changes
  useEffect(() => {
    // Clear selected characters when model changes
    setSelectedCharacters([]);
  }, [selectedModel]);

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={onClose}
      className="min-w-[1100px] max-h-[90vh] !overflow-auto p-7"
    >
      <div className="flex">
        <div className="w-full">
          <div>
            {/* Content for New tab */}
            <div className="">
              <div className="p-3 flex items-center justify-center gap-2">
                <Button
                  className={classNames("flex items-center  py-2 px-4  rounded gap-2 ", {
                    "font-semibold bg-red-500": tool === "inpaint",
                  })}
                  onClick={handleInpaint}
                >
                  <BrushIcon className="w-[23px] h-[23px]" />
                  Brush
                </Button>
                <Button
                  className={classNames("flex items-center text-left py-2 px-4  rounded gap-2 ", {
                    "font-semibold bg-red-500": tool === "eraser",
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
                <div className="flex justify-center items-center  overflow-auto">
                  <div className="relative w-fit h-fit">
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
                    {srcImg && (
                      <img
                        src={srcImg}
                        alt="Source"
                        className="absolute top-0 left-0 z-0"
                        style={{
                          width: canvasSize.width || 300,
                          height: canvasSize.height || 300,
                        }}
                      />
                    )}
                  </div>
                </div>

                <div className="mt-4 max-w-[688px] mx-auto">
                  <div className="mt-3 flex items-center gap-2">
                    <SelectBox
                      customClassName="text-[14px] min-w-[150px] max-w-[200px]   !border-[1px]"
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
                          .filter((p) =>
                            selectedModel === EAiBaseModelInpaintType.SDXL_ADULT ||
                            selectedModel === EAiBaseModelInpaintType.SDXL_4_OPT
                              ? p.type === "sdxl"
                              : p.type === "flux"
                          )
                          .map((p) => ({
                            label: p.character,
                            value: p.uuid,
                          }))}
                        defaultValue={selectedCharacters.map((p) => p.uuid)}
                        onChange={(values: (string | number)[], e) =>
                          handleCharacterChange(values, e)
                        }
                        placeholder="Select Characters"
                        customClassName="text-[14px] !w-[200px] !border-[1px] "
                        maxHeightDropdown="max-h-[210px]"
                      />
                    )}
                    <div className="flex items-center">
                      <label
                        htmlFor="numberOfImages"
                        className="mr-2 font-bold text-[14px] whitespace-nowrap"
                      >
                        Number of images:
                      </label>
                      <input
                        type="text"
                        value={numberOfImages}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, ""); // Remove non-numeric characters

                          if (value === "") {
                            setNumberOfImages("");

                            return;
                          }

                          const newNumber = parseInt(value, 10);
                          if (!isNaN(newNumber) && newNumber >= 1) {
                            setNumberOfImages(newNumber);
                          }
                        }}
                        className="input-md input-border w-[80px] !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                      />
                    </div>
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
                      onClick={handleInpaintImage}
                      className="btn btn-primary px-6 py-2 rounded-lg mr-2"
                      disabled={isLoading || !hasDrawn}
                    >
                      Inpaint
                    </Button>

                    <Button onClick={onClose} className="btn btn-secondary px-6 py-2 rounded-lg">
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalUI>
  );
};

export default InpaintNormalModal;
