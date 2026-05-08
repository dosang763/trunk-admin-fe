import { AIChapterService3 } from "@/app/API/AIChapterService3";
import { Character3, Cut, EAiBaseModelInpaintType } from "@/app/API/AIChapterService3.type";
import { FileService } from "@/app/API/FileService";
import { StoryService } from "@/app/API/StoryService";
import { BASE_MODEL_OPTIONS } from "@/app/constants/constant";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import useOutsideClick from "@/app/hooks/useOutsideClick";
import axios from "axios";
import classNames from "classnames";
import * as fabric from "fabric";
import { Canvas, FabricImage } from "fabric";
import { useCallback, useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";
import SelectBox from "../../bases/SelectBox";
import SelectMultiple from "../../bases/SelectMultiple";
import CutImageSlider from "../../CutImageSlider";
import BrushIcon from "../../icons/BrushIcon";
import CheckImageIcon from "../../icons/CheckImageIcon";
import CloseIcon from "../../icons/CloseIcon";
import DeleteOutlineIcon from "../../icons/DeleteOutlineIcon";
import EraserIcon from "../../icons/EraserIcon";
import FolderIcon from "../../icons/FolderIcon";
import LoadingIcon from "../../icons/LoadingIcon";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";

interface InpanintModalProps {
  isOpen: boolean;
  onClose: () => void;
  cut?: Cut;
  chapterId?: number;
  listCharacter: Character3[];
  onBgSelect: (index: number) => void;
  fetchListFrame: () => Promise<void>;
  initialTab: "inpainted" | "new";
}
const InpanintModal: React.FC<InpanintModalProps> = ({
  isOpen,
  onClose,
  cut,
  listCharacter,
  onBgSelect,
  fetchListFrame,
  initialTab = "new",
}) => {
  const dispatch = useAppDispatch();

  const canvasOriginRef = useRef<HTMLCanvasElement>(null);
  const fabricOriginRef = useRef<fabric.Canvas | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);
  const canvasInpaintRef = useRef<HTMLCanvasElement>(null);
  const fabricInpaintRef = useRef<fabric.Canvas | null>(null);
  const rfTranslate = useRef<HTMLDivElement>(null);
  const [srcImg, setSrcImg] = useState<string | null>(cut?.bgImage || null);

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
  const srcImgRef = useRef<string | null>(cut?.bgImage || null);
  const [activeTab, setActiveTab] = useState<"inpainted" | "new">(initialTab);
  const [selectedCharacters, setSelectedCharacters] = useState<Character3[]>([]);
  const [selectedInpaintedImage, setSelectedInpaintedImage] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedModel, setSelectedModel] = useState<EAiBaseModelInpaintType>(
    EAiBaseModelInpaintType.FLUX_NORMAL
  );

  const [isBackgroundSliderOpen, setIsBackgroundSliderOpen] = useState(false); // Add state for modal

  const classScene = `scene-${uuidv4()}`;
  const [translatedTexts, setTranslatedTexts] = useState<{ [key: number]: string }>({});
  const [isTranslating, setIsTranslating] = useState<{ [key: number]: boolean }>({});
  const [isTooltipVisible, setIsTooltipVisible] = useState<{ [key: number]: boolean }>({});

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
    setSrcImg(cut?.bgImage || null);
  }, [cut]);

  useEffect(() => {
    srcImgRef.current = cut?.bgImage || null;
  }, [cut]);

  useEffect(() => {
    if (
      isOpen &&
      srcImg &&
      canvasInpaintRef.current &&
      canvasRef.current &&
      canvasOriginRef.current &&
      activeTab === "new"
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
  }, [activeTab, isOpen, srcImg]);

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
      const res = await AIChapterService3.inpaintImage3(cut?.id, {
        prompt,
        originImage: srcImg || "",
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

  useEffect(() => {
    if (activeTab === "new") {
      handleInpaint(); // Automatically select the inpaint tool
    }
  }, [activeTab]);

  const handleDone = async () => {
    if (!selectedInpaintedImage || !cut?.id) return;
    setIsLoading(true);
    try {
      const imageIndex = cut.images.findIndex((img) => img.image === selectedInpaintedImage);
      await AIChapterService3.selectImageCut(cut.id, { imageIndex });
      fetchListFrame();
      onBgSelect(imageIndex);
      onClose();
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleDeleteImage = async (index: number) => {
    if (!cut) return;

    try {
      const res = await AIChapterService3.deleteMultipleImageCut(Number(cut.id), {
        imageIndices: [index],
      });

      if (res) {
        const updatedCut = {
          ...cut,
          images: cut.images.filter((_, idx) => idx !== index),
        };

    // Compute new index after deletion
        const nextIndex =
          index >= updatedCut.images.length ? Math.max(0, updatedCut.images.length - 1) : index;

    // Update selected image if the currently selected image was deleted
        if (selectedInpaintedImage === cut.images[index].image) {
          setSelectedInpaintedImage(updatedCut.images[nextIndex]?.image || null);
        }

        setCurrentIndex(nextIndex);
        onBgSelect(nextIndex);

    // Update cut to re-render the UI
        cut.images = updatedCut.images;
      }
    } catch (error) {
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
            description: "Delete failed",
            type: "danger",
          })
        );
      }
      onClose();
    }
  };
  const handleTranslation = useCallback(
    async (index: number, prompt: string) => {
      setIsTranslating((prev) => ({ ...prev, [index]: true }));
      try {
        const response = await StoryService.translateStory("English", "Korean", prompt);
        if (isTooltipVisible[index]) {
          setTranslatedTexts((prev) => ({ ...prev, [index]: response.data.data.content }));
        }
      } catch (error) {
        console.error("Translation error:", error);
      } finally {
        setIsTranslating((prev) => ({ ...prev, [index]: false }));
      }
    },
    [isTooltipVisible]
  );
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setHasDrawn(false);
      setSelectedCharacters([]);
      setSelectedModel(EAiBaseModelInpaintType.FLUX_NORMAL);
      setNumberOfImages("1");
      if (initialTab === "inpainted" && cut) {
        const currentImage = cut.images[cut.imageIndex];
        setSelectedInpaintedImage(currentImage?.image || null);
        setCurrentIndex(cut.imageIndex);
      } else {
        setSrcImg(cut?.bgImage || null);
      }
    }
  }, [isOpen, initialTab, cut]);

  useOutsideClick({
    ref: rfTranslate,
    handler: () => setIsTooltipVisible((prev) => ({ ...prev, [currentIndex]: false })),
  });
  useEffect(() => {
    if (isTooltipVisible[currentIndex]) {
      handleTranslation(currentIndex, cut?.images[currentIndex].prompt || "");
    }
  }, [handleTranslation, isTooltipVisible, currentIndex, cut]);

  const handleImageClick = (index: number) => {
    setIsBackgroundSliderOpen(true); // Open the BackgroundSliderModal
  };

  useEffect(() => {
    setSelectedCharacters([]);
  }, [selectedModel]);

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={onClose}
      className={" w-[1192px] max-h-[90vh] !overflow-auto p-7 "}
    >
      <div className="flex">
        <div className="w-full">
          <div className="flex border-b">
            <Button
              className={classNames("px-4 py-2", {
                "border-b-2 border-black": activeTab === "inpainted",
              })}
              onClick={() => setActiveTab("inpainted")}
            >
              Inpainted
            </Button>
            <Button
              className={classNames("px-4 py-2", {
                "border-b-2 border-black": activeTab === "new",
              })}
              onClick={() => setActiveTab("new")}
            >
              New
            </Button>
          </div>

          {activeTab === "inpainted" && (
            <div className="mt-4">
              {cut?.images?.length === 0 && (
                <div className="w-full h-[400px] flex items-center justify-center">
                  <div className="flex flex-col justify-center items-center w-full mt-10">
                    <FolderIcon className="w-[129px]" />
                    <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-[20px]">
                {cut?.images?.map((image, index) => {
                  const effects = image?.effects || [];
                  const texts = image?.texts || [];

                  return (
                    <>
                      <div
                        className="flex flex-col image-select relative"
                        key={index}
                        onClick={() => {
                          setSelectedInpaintedImage(image.image);
                          setCurrentIndex(index);
                        }}
                      >
                        <div className="relative">
                          <div className={"relative border rounded-md overflow-hidden"}>
                            <div
                              onClick={() => setCurrentIndex(index)}
                              onDoubleClick={() => handleImageClick(index)}
                              className="border-none h-full"
                            >
                              {image.finishedImage ? (
                                <img src={image.finishedImage} alt="" />
                              ) : (
                                <img src={image.image} alt="" />
                              )}
                            </div>
                            {/* <img src={image.finishedImage} alt="" /> */}
                            <Button
                              className="absolute top-2 right-2 flex flex-row gap-1 bg-white rounded-full"
                              onClick={() => handleDeleteImage(index)}
                              disabled={cut?.images?.length === 1}
                            >
                              <DeleteOutlineIcon />
                            </Button>
                          </div>
                          {selectedInpaintedImage === image.image && (
                            <div className="absolute bottom-[-9px] left-0 right-0 flex justify-center">
                              <CheckImageIcon />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-[10px] relative">
                          <p className="mt-2 font-bold">Prompt</p>
                          <Button
                            className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
                            onClick={() => {
                              setIsTooltipVisible((prev) => ({
                                ...prev,
                                [index]: true,
                              }));
                              setPrompt(image.prompt || "");
                              handleTranslation(index, image.prompt || "");
                            }}
                            disabled={!image.prompt}
                          >
                            KO
                          </Button>
                          {isTooltipVisible[index] && (
                            <div
                              ref={rfTranslate}
                              className="w-full p-2 min-h-[40px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 box-shadow-lg left-0"
                            >
                              <Button
                                className="absolute top-1 right-1"
                                onClick={() =>
                                  setIsTooltipVisible((prev) => ({
                                    ...prev,
                                    [index]: false,
                                  }))
                                }
                              >
                                <CloseIcon className="w-4 h-4 fill-white" />
                              </Button>
                              {isTranslating[index] ? (
                                <div className="absolute inset-0 flex justify-center items-center ">
                                  <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                                    <LoadingIcon className="fill-icon-disabled animate-spin" />
                                  </div>
                                </div>
                              ) : (
                                <div className="whitespace-pre-wrap">{translatedTexts[index]}</div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="border p-2 rounded-lg mt-1">{image.prompt}</div>
                      </div>
                    </>
                  );
                })}
              </div>
              <div className="flex justify-center mt-4">
                <Button
                  className="btn btn-primary px-6 py-2 rounded-lg mr-2"
                  disabled={isLoading || !selectedInpaintedImage || !cut?.id}
                  onClick={() => {
                    if (selectedInpaintedImage) {
                      setSrcImg(selectedInpaintedImage);
                      setActiveTab("new");
                    }
                  }}
                >
                  Continue Inpaint
                </Button>
                <Button
                  className="btn btn-primary px-6 py-2 rounded-lg mr-2"
                  disabled={isLoading || !selectedInpaintedImage || !cut?.id}
                  onClick={handleDone}
                >
                  Done
                </Button>
                <Button onClick={onClose} className="btn btn-secondary px-6 py-2 rounded-lg">
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {activeTab === "new" && (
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
                      <div
                        className="canvas inpaint relative z-2"
                        style={{ pointerEvents: "none" }}
                      >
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
                          customClassName="text-[14px] !w-[200px] !border-[1px]"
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
          )}
        </div>
      </div>
      {isBackgroundSliderOpen && (
        <CutImageSlider
          isOpen={isBackgroundSliderOpen}
          onClose={() => setIsBackgroundSliderOpen(false)}
          startIndex={currentIndex}
          images={cut?.images || []}
        />
      )}
    </ModalUI>
  );
};

export default InpanintModal;
