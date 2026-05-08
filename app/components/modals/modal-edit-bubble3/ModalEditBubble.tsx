import { IEffect } from "@/app/API/AIChapterService2.type";
import {
  AIWebtoonStory,
  Character3,
  Cut,
  IBorderConfig,
  IEffect3,
  IText3,
  Image as ImageType,
} from "@/app/API/AIChapterService3.type";
import { FileService } from "@/app/API/FileService";
import { SceneConstant } from "@/app/constants/scene";
import { useLetteringManagerPage } from "@/app/features/ai-webtoon/lettering/hooks/useLetteringManagerPage";
import { exportUrlImage, getFabricImageCenter } from "@/app/utils/utils";
import classNames from "classnames";
import { isEqual } from "lodash";
import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";
import PlusIconWhite from "../../icons/PlusIconWhite";
import { FontSettings } from "../../ListChapById3";
import { BubbleDetail } from "./Bubbles3";
import { IEditAreaRef, IImageState } from "./EditArea";
import { FormBorders } from "./forms/FormBorders";
import FormEdit from "./forms/FormEdit";
import FormFrame from "./forms/FormFrame";
import FormImage from "./forms/FormImage";
import { Scene3Ref } from "./Scene3";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";

const PlaygroundEditorBubble = dynamic(
  () => import("./forms/components/edittorBubble/PlaygroundEditorBubble"),
  {
ssr: false, // Lexical does not run well on SSR
  }
);
const PlaygroundEditorText = dynamic(
  () => import("./forms/components/edittorText/PlaygroundEditorText"),
  {
ssr: false, // Lexical does not run well on SSR
  }
);

const EditableScene = dynamic(() => import("./EditableScene"), { ssr: false });
const EditArea = dynamic(() => import("./EditArea"), { ssr: false });
interface ModalEditBubbleProps {
  isOpen: boolean;
  idImage?: number;
  item?: Cut;
  image?: string;
  useCharacter: Character3[];
  bubbles?: BubbleDetail[];
  listItem: (IEffect3 | IText3)[];
  onClose: () => void;
  updateCoordinates: (
    images: ImageType[],
    setLoading: (value: React.SetStateAction<boolean>) => void,
    avatarUrl: string,
    borderConfig: IBorderConfig,
    frameHeightImageContainer: number
  ) => Promise<void>;
  uploadedEffectsRef: React.MutableRefObject<string[]>;
  fontSettings: FontSettings;
  aiWebtoonStory?: AIWebtoonStory;
  configBorderDefault: IBorderConfig | null;
  dataInit: ImageType;
}

export type TypeTabEditModal = "bubble" | "text" | "image" | "edit" | "borders" | "frame";

interface IPositionListForm {
  x: number;
  y: number;
  zIndex: number;
}

type TFormElement = IEffect3 | IText3;

const ModalEditBubble: React.FC<ModalEditBubbleProps> = ({
  isOpen,
  item,
  image,
  useCharacter,
  bubbles,
  listItem,
  onClose,
  updateCoordinates,
  uploadedEffectsRef,
  fontSettings,
  aiWebtoonStory,
  configBorderDefault,
  dataInit,
}) => {
  const { languages, letteringTypes } = useLetteringManagerPage();
  const cachedConfigRef = useRef(configBorderDefault);
  const [loading, setLoading] = useState(false);

  const bubblesRef = useRef<Scene3Ref>();
  const editAreaRef = useRef<IEditAreaRef>();
  const [bubbleForm, setBubbleForm] = useState<BubbleDetail[]>(bubbles || []);
  const [listForm, setListForm] = useState<TFormElement[]>(listItem || []);
  const [selectedIndex, setSelectedIndex] = useState<number | undefined>(0);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | undefined>(undefined);
  const [selectedTab, setSelectedTab] = useState<TypeTabEditModal>("bubble");
  const [selectedEditType, setSelectedEditType] = useState<TEditType>("resize");
  const [undoStack, setUndoStack] = useState<IImageState[]>([]);
  const [redoStack, setRedoStack] = useState<IImageState[]>([]);
  const [editState, setEditState] = useState<IImageState>();
  const [isExportMode, setIsExportMode] = useState(false);
  const [positionListForm, setPositionListForm] = useState<IPositionListForm[]>(listItem || []);

  const selectedText = listForm.find((p) => p.zIndex === selectedItemIndex) as IText3;

  useEffect(() => {
    if (!dataInit) return;

    setEditState({
      left: dataInit?.editConfig?.left || 0,
      top: dataInit?.editConfig?.top || 0,
      width: dataInit?.editConfig?.width || dataInit?.imageWidth || SceneConstant.originalWidth,
      height: dataInit?.editConfig?.height || dataInit?.imageHeight || SceneConstant.originalHeight,
      angle: dataInit?.editConfig?.angle || 0,
      originalImage: dataInit.image,
      cropX: dataInit?.editConfig?.cropX || 0,
      cropY: dataInit?.editConfig?.cropY || 0,
      cropWidth:
        dataInit?.editConfig?.cropWidth || dataInit?.imageWidth || SceneConstant.originalWidth,
      cropHeight:
        dataInit?.editConfig?.cropHeight || dataInit?.imageHeight || SceneConstant.originalHeight,
      finishImage: dataInit.finishedImage,
      frameWidth: dataInit?.editConfig?.frameWidth || dataInit?.imageWidth,
      frameHeight: dataInit?.editConfig?.frameHeight || dataInit?.imageHeight,
      scaleX: dataInit?.editConfig?.scaleX || 1,
      scaleY: dataInit?.editConfig?.scaleY || 1,
      imageEditUrl: dataInit?.editImage,
      imageCenterPoint: dataInit?.editConfig?.imageCenterPoint
        ? dataInit?.editConfig?.imageCenterPoint
        : { x: dataInit?.imageWidth / 2, y: dataInit?.imageHeight / 2 },
      isEdited: false,
      frameWidthImageContainer: dataInit?.frameWidthImageContainer || dataInit?.imageWidth,
      frameHeightImageContainer: dataInit?.frameHeightImageContainer || dataInit?.imageHeight,

      newConfig: {
        cropX: dataInit?.editConfig?.cropX || 0,
        cropY: dataInit?.editConfig?.cropY || 0,
        cropWidth: 0,
        cropHeight: 0,
        scaleX: dataInit?.editConfig?.scaleX || 1,
        scaleY: dataInit?.editConfig?.scaleY || 1,
        topLeft: null,
        bottomRight: null,
      },
    });
  }, [dataInit]);

  useEffect(() => {
    if (!dataInit) return;

    if (!cachedConfigRef.current) {
      cachedConfigRef.current = configBorderDefault;
    }

    setEditState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        borderColor: dataInit.borderConfig?.borderColor || cachedConfigRef.current?.borderColor,
        borderType: dataInit.borderConfig?.borderType || cachedConfigRef.current?.borderType,
        borderWeight: dataInit.borderConfig?.borderWeight || cachedConfigRef.current?.borderWeight,
      };
    });
  }, [dataInit]);

  const onChangeTabActive = (tab: TypeTabEditModal) => {
    setSelectedTab(tab);
    if (tab !== "edit") {
      setSelectedEditType("resize");
    }
  };

  const handleAdd = useCallback(() => {
    setBubbleForm((prev) => {
      const newFormValues = [...prev];
      console.log(prev, "handleAdd");
      newFormValues.push({
        type: "add",
        characterUuid: "",
        tail: {
          tipX: 0.07454545454545454,
          tipY: 0.20909090909090908,
          midpointX: 0.10933333333333334,
          midpointY: 0.1795191919191919,
        },
        x: 0.0763636,
        y: 0.0636364,
        content: "Bubble Content",
        contentJson: "",
        bubble: undefined,
        bubbleType: "speech",
        fontFamily: fontSettings?.fontFamily,
        fontSize: fontSettings?.fontSize,
        // fontFamily: fonts[fonts.length - 1].value,
        // fontSize: pattern === "text" ? 40 : 12,
        index: newFormValues.length,
        bubbleWidth: "auto",
        bubbleHeight: "auto",
        fontWeight: fontSettings?.fontWeight as BubbleDetail["fontWeight"],
        fontStyle: aiWebtoonStory?.dialogueFontStyle || "normal",
        bubbleFontColor: aiWebtoonStory?.dialogueColor || "",
        bubbleBackgroundColor: aiWebtoonStory?.bubbleFillColor || "",
        bubbleBorderColor: aiWebtoonStory?.bubbleStrokeColor || "",
      });
      setSelectedIndex(newFormValues.length - 1);
      return newFormValues;
    });
  }, [aiWebtoonStory, fontSettings?.fontFamily, fontSettings?.fontSize, fontSettings?.fontWeight]);

  const handleAddEffect = (image: string) => {
    setListForm((prev) => {
      const highestZIndex = Math.max(1, ...prev.map((item) => item.zIndex ?? 0));
      console.log(prev, highestZIndex, "add effect");
      return [
        ...prev,
        {
          image,
          rotate: 0,
          x: 100,
          y: 100,
          isDisable: false,
          zIndex: highestZIndex + 1,
        },
      ];
    });
  };

  const handleAddText = () => {
    setListForm((prev) => {
      const highestZIndex = Math.max(1, ...prev.map((item) => item.zIndex ?? 0));
      console.log(prev, highestZIndex, "Add Text");
      const newZIndex = highestZIndex + 1;

      setSelectedItemIndex(newZIndex);

      setPositionListForm((positionPrev) => [
        ...positionPrev,
        {
          x: SceneConstant.originalWidth / 2,
          y: 100,
          zIndex: newZIndex,
        },
      ]);

      return [
        ...prev,
        {
          text: "text",
          textJson: "",
          x: SceneConstant.originalWidth / 2,
          y: 100,
          fontWeight: fontSettings?.fontWeight as BubbleDetail["regular"],
          fontStyle: aiWebtoonStory?.dialogueFontStyle || "normal",
          fontFamily: fontSettings?.fontFamily,
          fontSize: fontSettings?.fontSize,
          isDisable: false,
          rotate: 0,
          zIndex: newZIndex,
          fontColor: aiWebtoonStory?.dialogueColor || "",
          scale: 1,
        },
      ];
    });
  };

  const handleChange = useCallback(
    (updatedValues: Partial<BubbleDetail>) => {
      setBubbleForm((prevForms) => {
        if (selectedIndex === undefined || selectedIndex < 0 || selectedIndex >= prevForms.length) {
          return prevForms;
        }

        const currentForm = prevForms[selectedIndex];
        // Only update if values actually changed
        if (isEqual(currentForm, { ...currentForm, ...updatedValues })) {
          return prevForms;
        }

        return prevForms.map((form, index) =>
          index === selectedIndex ? { ...form, ...updatedValues } : form
        );
      });
    },
    [selectedIndex]
  );

  const handleChangeItem = useCallback((b: Partial<IEffect>) => {
    const { ...rest } = b;
    setListForm((prev) => {
      const newList = [...prev];
      const idx = newList.map((i) => i.zIndex).indexOf(b.zIndex || 0);
      if (idx === undefined) return newList;
      newList[idx || 0] = {
        ...newList[idx || 0],
        ...rest,
      };

      return newList;
    });
  }, []);

  const handleDeleteBubble = useCallback(
    (index: number) => {
      if (typeof index !== "number" || index < 0 || index >= bubbleForm.length) {
        return;
      }

      setBubbleForm((prevForms) => {
        const newForms = [...prevForms];
        newForms.splice(index, 1);
        return newForms;
      });

      setSelectedIndex(0);
    },
    [bubbleForm.length]
  );

  const handleDeleteItem = useCallback((zIndex: number) => {
    if (!bubblesRef.current) return;

    setListForm((prev) => prev.filter((item) => item.zIndex !== zIndex));

    setSelectedItemIndex(undefined);

    setPositionListForm((prev) => prev.filter((item) => item.zIndex !== zIndex));

    bubblesRef.current.deleteText(zIndex);
  }, []);

  const uploadFile = useCallback(async (data: string[]) => {
    const listBlob = await Promise.all(
      data.map((dataItem) => fetch(dataItem).then((response) => response.blob()))
    );
    const listFile = listBlob.map(
      (blob, index) => new File([blob], `image${index}.jpg`, { type: "image/jpg" })
    );
    const dataTransfer = new DataTransfer();
    listFile.forEach((file) => dataTransfer.items.add(file));

    const responses = (
      await Promise.all(
        listFile?.map(async (file) => {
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

    // const urlsSave = responses.map((key) => `${process.env.NEXT_PUBLIC_IMAGE_SERVER}${key}`);
    // const urlsSave = responses;
    // console.log("uploadFile-----data-------:", "data");
    // console.log("uploadFile-----urlsSave---:", urlsSave);
    return responses;
  }, []);

  const extractTextsWithPositions = (
    listForm: TFormElement[],
    positionListForm: IPositionListForm[]
  ): IText3[] => {
    return listForm
      .filter((item): item is IText3 => {
        return !item.isDisable && !(item as any).image;
      })
      .map((text) => {
        const position = positionListForm.find((pos) => pos.zIndex === text.zIndex);
        if (position) {
          return {
            ...text,
            x: position.x,
            y: position.y,
          };
        }
        return text;
      });
  };

  const extractEffects = (listForm: TFormElement[]): IEffect3[] => {
    return listForm.filter((e) => !e.isDisable && !!(e as IEffect3).image) as IEffect3[];
  };
  const extractBubbleCoordinates = (bubbleForm: BubbleDetail[]) => {
    return bubbleForm.filter((b) => !!b.content).map(bubbleDetail2Coordinate);
  };

  const combineImagesHelper = async ({
    frontImage,
    backImage,
    imageCenterPoint,
    rotate,
    cropX,
    cropY,
    isCropped,
    widthCuttingResize,
    heightCuttingCutting,

    width,
    height,
  }: {
    frontImage: string;
    backImage: string;
    imageCenterPoint: { x: number; y: number };
    rotate: number;
    cropX: number;
    cropY: number;
    cropWidth: number;
    cropHeight: number;
    isCropped?: boolean;
    widthCuttingResize: number;
    heightCuttingCutting: number;
    width: number;
    height: number;
  }) => {
    const topLeftScaled = isCropped ? [Math.round(cropX), Math.round(cropY)] : null;

    const bottomRightScaled = isCropped
      ? [Math.round(cropX + width), Math.round(cropY + height)]
      : null;

    const response = await FileService.combineImages({
      frontImage,
      backImage,
  imageCenterPointX: Math.round(imageCenterPoint.x), // of the final image after crop and resize
  imageCenterPointY: Math.round(imageCenterPoint.y), // of the final image after crop and resize
      rotate,
  topLeft: topLeftScaled, // of the cut relative to the original image
  bottomRight: bottomRightScaled, // of the cut relative to the original image
  resizeWidth: Math.round(widthCuttingResize), // of the final image after crop and resize
  resizeHeight: Math.round(heightCuttingCutting), // of the final image after crop and resize

      borderType: editState?.borderType || "",
      borderColor: editState?.borderColor || "",
      borderWeight: editState?.borderWeight || 0,

      frameHeightImageContainer: editState?.frameHeightImageContainer,
    });

    return response.data.data;
  };

  const buildEditConfig = (
    editState: IImageState,
    fallbackEditUrl: string,
    item: Cut,
    widthCuttingResize: number,
    heightCuttingCutting: number,
    newImageCenterPoint: { x: any; y: any } | null
  ) => {
    const newConfig = editState.newConfig;
    const scaleX = newConfig?.scaleX || 1;
    const scaleY = newConfig?.scaleY || 1;

    return {
      image: fallbackEditUrl || "",
      left: editState.left || 0,
      top: editState.top || 0,
      width: widthCuttingResize,
      height: heightCuttingCutting,
      frameWidth: editState.frameWidth || SceneConstant.originalWidth,
      frameHeight: editState.frameHeight || item.imageHeight,
      scaleX,
      scaleY,
      angle: editState.angle || 0,
      cropX: editState.cropX || 0,
      cropY: editState.cropY || 0,
      cropWidth: editState.cropWidth || SceneConstant.originalWidth,
      cropHeight: editState.cropHeight || SceneConstant.originalHeight,
      imageCenterPoint: newImageCenterPoint || { x: 0, y: 0 },
    };
  };

  const getImages = useCallback(
    async ({
      urlsSave,
      widthCuttingResize,
      heightCuttingCutting,
      width,
      height,
    }: {
      urlsSave: string[];
      widthCuttingResize: number;
      heightCuttingCutting: number;
      width: number;
      height: number;
    }): Promise<ImageType[]> => {
      if (!item?.images?.length) return [];

      // Pre-calculate common values
      const [editImageUrl, finishImageTransparent] = urlsSave;
      const editStateRest = editState as IImageState;
      const isCropped = editStateRest?.isCropped || false;

      // Pre-load images
      const [backImage, frontImage] = await Promise.all([
        loadImage(editImageUrl),
        loadImage(finishImageTransparent),
      ]);

      // Pre-calculate shared values
      const fabricImagePrams = {
        left: editStateRest.left,
        top: editStateRest.top,
        scaleX: editStateRest.scaleX,
        scaleY: editStateRest.scaleY,
        angle: editStateRest.angle,
        width: editStateRest.cropWidth,
        height: editStateRest.cropHeight,
      };
      const newImageCenterPoint = getFabricImageCenter(fabricImagePrams) ?? { x: 0, y: 0 };
      const effects = extractEffects(listForm);
      const texts = extractTextsWithPositions(listForm, positionListForm);
      const bubbles = extractBubbleCoordinates(bubbleForm);

      // Process only the target image
      const targetImageIndex = item.imageIndex;
      const targetImage = item.images[targetImageIndex];

      if (!targetImage) return item.images;

      const combined = await combineImagesHelper({
        frontImage: finishImageTransparent,
        backImage: editImageUrl,
        imageCenterPoint: newImageCenterPoint,
        rotate: editStateRest?.angle || 0,
        cropX: editStateRest?.newConfig?.cropX || 0,
        cropY: editStateRest?.newConfig?.cropY || 0,
        cropWidth: editStateRest?.newConfig?.cropWidth || 0,
        cropHeight: editStateRest?.newConfig?.cropHeight || 0,
        isCropped,
        widthCuttingResize,
        heightCuttingCutting,
        width,
        height,
      });

      // Create new images array with updated target image
      const updatedImages = [...item.images];
      updatedImages[targetImageIndex] = {
        ...targetImage,
        bubbles,
        effects,
        texts,
        finishedImage: combined.merge_url,
        editImage: combined.crop_url,
        editConfig: buildEditConfig(
          editStateRest,
          editImageUrl,
          item,
          widthCuttingResize,
          heightCuttingCutting,
          newImageCenterPoint
        ),
      };

      // Cleanup
      URL.revokeObjectURL(backImage.src);
      URL.revokeObjectURL(frontImage.src);

      return updatedImages;
    },
    [bubbleForm, editState, item, listForm, positionListForm]
  );

  const loadImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  };

  const handleSave = useCallback(async () => {
    setLoading(true);
    bubblesRef.current?.stopEditing?.();
    setIsExportMode(true);

    setTimeout(async () => {
      try {
        console.time("Total save process");

        console.time("Step 1: Initial setup");
        console.timeEnd("Step 1: Initial setup");

        console.time("Step 2: Export bubble image");
        const finishDataUrl = await bubblesRef.current?.exportBubbleAsImage();
        const editElement = document.getElementById("img-scene") as HTMLElement;
        const editElementCrop = document.getElementById("img-scene-crop") as HTMLElement;
        const editBoxElement = document.getElementById("box-edit") as HTMLElement;
        if (!editElement) throw new Error("Missing elements for export");
        console.timeEnd("Step 2: Export bubble image");
        console.time("Step 3: Set crossOrigin");
        // Ensure images have crossOrigin set
        editElement.querySelectorAll("img").forEach((img) => (img.crossOrigin = "anonymous"));
        editBoxElement.querySelectorAll("img").forEach((img) => (img.crossOrigin = "anonymous"));
        console.timeEnd("Step 3: Set crossOrigin");

        console.time("Step 4: Get bounding rect");
        const boundingImgScene = editElement.getBoundingClientRect();
        console.timeEnd("Step 4: Get bounding rect");

        const scaleFactor = 1;

        console.time("Step 5: Export images");
        const [editDataUrlInit, editBoxDataUrl] = await Promise.all([
          exportUrlImage(editElement, "png", scaleFactor.toString()),
          exportUrlImage(editBoxElement, "png", scaleFactor.toString()),
        ]);
        console.timeEnd("Step 5: Export images");

        console.time("Step 6: Calculate dimensions");
        const width = editElementCrop.offsetWidth;
        const height = editElementCrop.offsetHeight;
        const widthCuttingResize = Math.round(boundingImgScene.width);
        const heightCuttingCutting = Math.round(boundingImgScene.height);
        console.timeEnd("Step 6: Calculate dimensions");

        const editDataUrl = editDataUrlInit;
        const editImageUrlSave = editBoxDataUrl;

        console.time("Step 7: Log point 2");
        console.timeEnd("Step 7: Log point 2");

        if (editDataUrl && finishDataUrl && editImageUrlSave) {
          console.time("Step 8: Upload files");
          const urlsSave = await uploadFile(
            editState?.isEdited
              ? [editDataUrl, finishDataUrl, editImageUrlSave]
              : [finishDataUrl, editImageUrlSave]
          );
          console.timeEnd("Step 8: Upload files");

          console.time("Step 9: Process URLs");
          if (!editState?.isEdited) {
            urlsSave.splice(0, 0, dataInit?.editImage || dataInit?.image || "");
          } else if (editState?.isEdited) {
            urlsSave[0] = dataInit?.editImage || dataInit?.image || "";
          }
          console.timeEnd("Step 9: Process URLs");

          console.time("Step 10: Get images");
          const images = await getImages({
            urlsSave,
            widthCuttingResize,
            heightCuttingCutting,
            width,
            height,
          });
          console.timeEnd("Step 10: Get images");

          console.time("Step 11: Update coordinates");
          const borderConfig = {
            borderType: editState?.borderType || "",
            borderColor: editState?.borderColor || "",
            borderWeight: editState?.borderWeight || 0,
          };
          await updateCoordinates(
            images,
            setLoading,
            "",
            borderConfig,
            editState?.frameHeightImageContainer || height
          );
          console.timeEnd("Step 11: Update coordinates");
        }
      } catch (error) {
        console.error("Error saving:", error);
      } finally {
        console.timeEnd("Total save process");
        setLoading(false);
        setIsExportMode(false);
      }
    }, 100);
  }, [
    dataInit,
    uploadFile,
    editState?.isEdited,
    editState?.borderType,
    editState?.borderColor,
    editState?.borderWeight,
    editState?.frameHeightImageContainer,
    getImages,
    updateCoordinates,
  ]);

  useEffect(() => {
    // bubblesRef.current = [];
    setLoading(false);
  }, [isOpen]);

  const charactersInFrame = useMemo(() => {
    return useCharacter.filter((c) => item?.characters.some((char) => char === c.uuid));
  }, [item?.characters, useCharacter]);

  const hasItemBlank = useMemo(() => {
    return bubbleForm.some((bubble) => !bubble.content);
  }, [bubbleForm]);

  useEffect(() => {
    if (selectedTab === "bubble") {
      // Only set selectedIndex if there are existing bubbles
      if (selectedIndex === undefined && bubbleForm.length > 0) {
        setSelectedIndex(0);
      }
      setSelectedItemIndex(undefined);
    } else if (selectedTab === "text") {
      setSelectedIndex(undefined);
    } else {
      setSelectedIndex(undefined);
      setSelectedItemIndex(undefined);
    }
  }, [selectedIndex, selectedItemIndex, selectedTab, bubbleForm.length]);

  useEffect(() => {
    if (selectedIndex !== undefined) setSelectedTab("bubble");
  }, [selectedIndex]);

  return (
    <ModalUI
      id="ModalEditBubble"
      isOpen={isOpen}
      onClose={onClose}
      bCloseBtn={true}
      className="min-w-[1200px] h-[880px] !overflow-auto p-5 scrollbar-none"
    >
      <div className="grid h-full items-center relative">
        <div className="grid gap-8 grid-cols-[688px_1fr]">
          <div
            className="relative border border-[#171717/20] rounded-md overflow-hidden"
            style={{
              width: SceneConstant.originalWidth + 2,
              height: (editState?.frameHeightImageContainer ?? SceneConstant.originalHeight) + 2,
              // minWidth: SceneConstant.originalWidth,
              // minHeight: SceneConstant.originalHeight,
            }}
          >
            {editState === undefined ? null : (
              <div
                className={classNames({
                  "absolute z-10 top-0 left-0": selectedTab !== "edit",
                  "z-10 relative": selectedTab === "edit",
                })}
                id="box-edit"
              >
                <EditArea
                  forwardedRef={editAreaRef}
                  item={item}
                  undoStack={undoStack}
                  redoStack={redoStack}
                  selectedEditType={selectedEditType}
                  editState={editState}
                  setUndoStack={setUndoStack}
                  setRedoStack={setRedoStack}
                  setEditState={setEditState}
                  isExporting={isExportMode}
                  selectedTab={selectedTab}
                />
              </div>
            )}

            {editState && (
              <div
                className={classNames({ "absolute -z-10 top-0 left-0": selectedTab === "edit" })}
              >
                <EditableScene
                  classScene="download-scene"
                  forwardedRef={bubblesRef}
                  isOpen={isOpen}
                  imageUrl={image || ""}
                  bubbles={bubbleForm}
                  listItem={listForm}
                  selectedItemIndex={selectedItemIndex}
                  selectedTab={selectedTab}
                  setSelectedIndex={(value) => {
                    if (value !== selectedIndex) return setSelectedIndex(value);
                  }}
                  handleDeleteItem={handleDeleteItem}
                  handleChangeItem={handleChangeItem}
                  setPositionListForm={setPositionListForm}
                  setSelectedItemIndex={setSelectedItemIndex}
                  setSelectedTab={setSelectedTab}
                  imageHeight={dataInit?.imageHeight}
                  height={dataInit?.imageHeight}
                  imageWidth={dataInit?.imageWidth}
                  editState={editState}
                  setEditState={setEditState}
                  isExporting={isExportMode}
                />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-4 w-full h-auto overflow-auto">
            <div className="flex gap-3 border-b w-fit">
              <button
                onClick={() => onChangeTabActive("bubble")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "bubble",
                })}
              >
                Bubble
              </button>
              <button
                onClick={() => onChangeTabActive("text")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "text",
                })}
              >
                Text
              </button>
              <button
                onClick={() => onChangeTabActive("image")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "image",
                })}
              >
                Image
              </button>
              <button
                onClick={() => onChangeTabActive("edit")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "edit",
                })}
              >
                Edit
              </button>
              <button
                onClick={() => onChangeTabActive("borders")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "borders",
                })}
              >
                Borders
              </button>
            </div>
            {selectedTab === "bubble" && (
              <>
                <div className="">
                  <Button
                    disabled={hasItemBlank || loading}
                    className="btn btn-primary px-6 py-2 rounded-lg gap-2"
                    onClick={() => handleAdd()}
                  >
                    <PlusIconWhite className="w-4 h-4" />
                    Add Dialogue bubble
                  </Button>
                </div>

                <div className="">
                  {selectedIndex !== undefined && bubbleForm?.length ? (
                    <PlaygroundEditorBubble
                      bubbleForm={bubbleForm[selectedIndex]}
                      onChange={handleChange}
                      charactersInFrame={charactersInFrame}
                      indexBubble={selectedIndex}
                      isGenerating={loading}
                      onDelete={handleDeleteBubble}
                    />
                  ) : null}
                </div>
              </>
            )}
            {selectedTab === "text" && (
              <>
                <div className="">
                  <Button
                    disabled={loading}
                    className="btn btn-primary px-6 py-2 rounded-lg gap-2"
                    onClick={() => handleAddText()}
                  >
                    <PlusIconWhite className="w-4 h-4" />
                    Add Text
                  </Button>
                </div>
                {selectedItemIndex !== undefined && selectedText?.fontFamily && (
                  <>
                    <PlaygroundEditorText
                      index={selectedItemIndex}
                      text={selectedText}
                      onChange={handleChangeItem}
                      onDelete={handleDeleteItem}
                      isGenerating={loading}
                    />
                  </>
                )}
              </>
            )}

            {selectedTab === "image" && (
              <FormImage
                isGenerating={loading}
                handleAddEffect={handleAddEffect}
                uploadedEffectsRef={uploadedEffectsRef}
                languages={languages}
                letteringTypes={letteringTypes}
                aiWebtoonStory={aiWebtoonStory}
              />
            )}

            {selectedTab === "edit" && editState && (
              <FormEdit
                selectedEditType={selectedEditType}
                setSelectedEditType={setSelectedEditType}
                undo={() => editAreaRef.current?.undo()}
                redo={() => editAreaRef.current?.redo()}
                cropImage={() => editAreaRef.current?.cropImage()}
                undoStack={undoStack}
                redoStack={redoStack}
                imageWidth={dataInit?.imageWidth}
                imageHeight={dataInit?.imageHeight}
                setEditState={setEditState}
                editState={editState}
              />
            )}

            {selectedTab === "borders" && editState && (
              <FormBorders editState={editState} setEditState={setEditState} />
            )}

            {editState && (
              <FormFrame
                width={editState.frameWidthImageContainer || 0}
                height={editState.frameHeightImageContainer || 0}
                className={selectedTab === "frame" ? "block" : "hidden"}
                onApply={(value) => {
                  setEditState((prev) => {
                    if (!prev) return prev;
                    return {
                      ...prev,
                      frameHeightImageContainer: Number(value),
                      isEdited: true,
                    };
                  });
                }}
              />
            )}
          </div>
        </div>

        <img
          id="img-scene"
          src={editState?.imageEditUrl || editState?.originalImage}
          alt=""
          style={{
            zIndex: -1,
            position: "absolute",
            scale: `${editState?.scaleX || 1} ${editState?.scaleY || 1}`,
            width: "auto",
            transformOrigin: "top left",
            top: 1,
            left: 1,
          }}
        />

        <img
          id="img-scene-crop"
          src={editState?.imageEditUrl}
          alt=""
          style={{
            zIndex: -1,
            position: "absolute",
            width: "auto",
            transformOrigin: "top left",
            top: 1,
            left: 1,
          }}
        />

        <div className="flex justify-center mt-4 gap-2">
          <Button
            disabled={loading || hasItemBlank}
            onClick={handleSave}
            className="btn btn-primary px-6 py-2 rounded-lg"
          >
            {loading ? "Saving..." : "Done"}
          </Button>
          <Button
            disabled={loading}
            onClick={onClose}
            className="btn btn-secondary px-6 py-2 rounded-lg"
          >
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalEditBubble;

const bubbleDetail2Coordinate = (b: BubbleDetail) => {
  return {
    characterUuid: b.characterUuid,
    content: b.content,
    contentJson: b.contentJson,
    coordinate: {
      head: [b.tail.tipX, b.tail.tipY],
      bubble: [b.x <= 1 ? b.x : b.x / 100, b.y <= 1 ? b.y : b.y / 100],
      mid: [b.tail.midpointX, b.tail.midpointY],
    },
    bubbleType: b.bubbleType,
    fontFamily: b.fontFamily,
    fontSize: b.fontSize,
    // TODO
    bubbleWidth: b.bubbleWidth,
    bubbleHeight: b.bubbleHeight,
    fontWeight: b.fontWeight,
    fontStyle: b.fontStyle,
    bubbleBackgroundColor: b.bubbleBackgroundColor,
    bubbleBorderColor: b.bubbleBorderColor,
    bubbleFontColor: b.bubbleFontColor,
  };
};

export type TEditType = "resize" | "location" | "crop" | "rotate";
