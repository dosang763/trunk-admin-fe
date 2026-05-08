import {
  Characters2,
  Dialogue,
  IEffect,
  Image,
  IText,
  SceneFrame2,
} from "@/app/API/AIChapterService2.type";
import { FONTS } from "@/app/constants/font";
import { SceneConstant } from "@/app/constants/scene";
import { useAppDispatch } from "@/app/hooks/common";
import classNames from "classnames";
import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";
import PlusIconWhite from "../../icons/PlusIconWhite";
import { FontSettings } from "../../ListChapById3";
import { BubbleDetail } from "./Bubbles";
import EditArea, { IEditAreaRef, IImageState } from "./EditArea";
import FormBubble from "./forms/FormBubble";
import FormEdit from "./forms/FormEdit";
import FormImage from "./forms/FormImage";
import FormText from "./forms/FormText";
import { SceneRef } from "./Scene";

const EditableScene = dynamic(() => import("./EditableScene"), { ssr: false });

interface ModalEditBubbleProps {
  isOpen: boolean;
  idImage?: number;
  item?: SceneFrame2;
  image?: string;
  useCharacter: Characters2[];
  bubbles?: BubbleDetail[];
  listItem: (IEffect | IText)[];
  onClose: () => void;
  updateCoordinates: (
    images: Image[],
    dialogues: Dialogue[],
    setLoading: (value: React.SetStateAction<boolean>) => void
  ) => void;
  uploadedEffectsRef: React.MutableRefObject<string[]>;
  fontSettings: FontSettings;
}

const ModalEditBubble: React.FC<ModalEditBubbleProps> = ({
  isOpen,
  idImage,
  item,
  image,
  useCharacter,
  bubbles,
  listItem,
  onClose,
  updateCoordinates,
  uploadedEffectsRef,
  fontSettings,
}) => {
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const dispatch = useAppDispatch();

  const bubblesRef = useRef<SceneRef>();
  const editAreaRef = useRef<IEditAreaRef>();
  const [bubbleForm, setBubbleForm] = useState<BubbleDetail[]>(bubbles || []);
  const [listForm, setListForm] = useState<(IEffect | IText)[]>(listItem || []);
  const [bubbleForm_Deleted, setBubbleForm_Deleted] = useState<BubbleDetail[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | undefined>(0);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | undefined>(0);
  const [selectedTab, setSelectedTab] = useState<"bubble" | "text" | "image" | "edit">("bubble");
  const [selectedEditType, setSelectedEditType] = useState<TEditType>("resize");
  const [undoStack, setUndoStack] = useState<IImageState[]>([]);
  const [redoStack, setRedoStack] = useState<IImageState[]>([]);
  const [editState, setEditState] = useState<IImageState>();

  // TODO: debug
  (window as any)["bubblesRef"] = bubblesRef.current;

  const handleAdd = useCallback(() => {
    setBubbleForm((prev) => {
      const newFormValues = [...prev];
      const dialogueUuid = uuidv4();
      newFormValues.push({
        type: "add",
        dialogueUuid: dialogueUuid,
        characterUuid: "",
        tail: {
          tipX: 0.07454545454545454,
          tipY: 0.20909090909090908,
          midpointX: 0.10933333333333334,
          midpointY: 0.1795191919191919,
        },
        x: 0.0763636,
        y: 0.0636364,
        content: "",
        bubble: undefined,
        character: "",
        bubbleType: "speech",
        fontFamily: fontSettings?.fontFamily,
        fontSize: fontSettings?.fontSize,
        // fontFamily: fonts[fonts.length - 1].value,
        // fontSize: pattern === "text" ? 40 : 12,
        index: newFormValues.length,
        bubbleWidth: "auto",
        bubbleHeight: "auto",
        fontWeight: fontSettings?.fontWeight as BubbleDetail["fontWeight"],
        fontStyle: "normal",
      });
      setSelectedIndex(newFormValues.length - 1);
      return newFormValues;
    });
  }, []);

  const handleAddEffect = (image: string) => {
    setListForm((prev) => {
      const highestZIndex = Math.max(1, ...prev.map((item) => item.zIndex));
      console.log(prev, highestZIndex);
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
      const highestZIndex = Math.max(1, ...prev.map((item) => item.zIndex));
      setSelectedItemIndex(highestZIndex + 1);
      return [
        ...prev,
        {
          text: "text",
          x: 100,
          y: 100,
          fontFamily: FONTS[0].value,
          fontSize: 12,
          fontWeight: "regular",
          fontStyle: "normal",
          isDisable: false,
          rotate: 0,
          zIndex: highestZIndex + 1,
          fontColor: "rgb(71, 34, 3)",
        },
      ];
    });
  };

  const handleChange = useCallback(
    (b: Partial<BubbleDetail>) => {
      setBubbleForm((prev) => {
        const newFormValues = [...prev];
        newFormValues[selectedIndex || 0] = {
          ...newFormValues[selectedIndex || 0],
          ...b,
        };
        return newFormValues;
      });
    },
    [selectedIndex]
  );

  const handleChangeItem = useCallback((b: Partial<IEffect>) => {
    setListForm((prev) => {
      const newList = [...prev];
      const idx = newList.map((i) => i.zIndex).indexOf(b.zIndex || 0);
      if (idx === undefined) return newList;
      newList[idx || 0] = {
        ...newList[idx || 0],
        ...b,
      };
      return newList;
    });
  }, []);

  const handleDelete = useCallback(() => {
    setBubbleForm((prev) => {
      const newFormValues = [...prev];
      const bubbleDeleted = newFormValues[selectedIndex || 0];

      // Only add to bubbleForm_Deleted if the bubble is not an add bubble
      if (bubbleDeleted.type !== "add")
        setBubbleForm_Deleted((prev) => {
          const newBubbleForm_Del = [...prev];
          newBubbleForm_Del.push(bubbleDeleted);
          return newBubbleForm_Del;
        });

      // Remove the bubble from bubbleForm
      newFormValues.splice(selectedIndex || 0, 1);
      return newFormValues;
    });

    setSelectedIndex(-1);
    setTimeout(() => {
      setSelectedIndex(0);
    }, 0);
  }, [selectedIndex]);

  const handleDeleteItem = useCallback((zIndex: number) => {
    if (!bubblesRef.current) return;
    setListForm((prev) => {
      const newList = [...prev];

      const idx = newList.map((i) => i.zIndex).indexOf(zIndex);
      if (idx === undefined) return newList;
      newList[idx] = {
        ...newList[idx],
        isDisable: true,
      };
      setSelectedItemIndex(undefined);
      return newList;
    });
    bubblesRef.current.deleteText(zIndex);
  }, []);

  const handleSave = useCallback(async () => {
    setLoading(true);

    try {
      // Create Map of dialogueUuid to BubbleDetail
      const dialogueUuidUsed = new Map(bubbleForm.map((bubble) => [bubble.dialogueUuid, bubble]));
      // Get dialogueUuid of bubbleForm_Deleted
      const deletedCoordinates = bubbleForm_Deleted.map((b) => b.dialogueUuid);
      // Get dialogueUuid of image other than current image
      const dialoguesUsed_ImageOther = item?.dialogues
        .filter((d) => !deletedCoordinates.includes(d.dialogueUuid))
        .map((d) => d.dialogueUuid);

      const allDialogues = [
        ...(item?.dialogues?.filter(
          (d) => !bubbleForm.some((b) => b.dialogueUuid === d.dialogueUuid)
        ) || []),
        ...bubbleForm,
      ];

      const dialogues: Dialogue[] = allDialogues
        .filter((b) => {
          return (
            dialogueUuidUsed.has(b.dialogueUuid) || // Current image
            dialoguesUsed_ImageOther?.includes(b.dialogueUuid) // Image other than current image
          );
        })
        .map((b) => ({
          characterUuid: b?.characterUuid || "",
          content: b?.content || "",
          dialogueUuid: b?.dialogueUuid || "",
        }));

      const images: Image[] =
        item?.images?.map((img, index) => {
          // Case 1: Replace coordinates
          // Update only on the image that is currently being edited
          const effects = listForm.filter(
            (e) => !e.isDisable && !!(e as IEffect).image
          ) as IEffect[];
          const texts = listForm.filter((e) => !e.isDisable && !(e as IEffect).image) as IText[];
          if (item?.imageIndex === index)
            return {
              ...img,
              coordinates: bubbleForm?.map((b) => bubbleDetail2Coordinate(b)),
              effects: effects,
              texts: texts,
            };

          // Case 2: Migrate coordinates
          // Create Map of dialogueUuid to BubbleDetail
          const newCoordinates = Array.from(dialogueUuidUsed.values()).filter(
            (b) => b.type === "add"
          );
          return {
            ...img,
            coordinates: [
              ...img.coordinates.filter((c) => !deletedCoordinates.includes(c.dialogueUuid)),
              ...newCoordinates.map((b) => bubbleDetail2Coordinate(b)),
            ],
            effects: effects,
            texts: texts,
            imageWidth: editState?.width || SceneConstant.originalWidth,
          };
        }) || [];

      updateCoordinates(images, dialogues, setLoading);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [
    bubbleForm,
    bubbleForm_Deleted,
    editState?.width,
    item?.dialogues,
    item?.imageIndex,
    item?.images,
    listForm,
    updateCoordinates,
  ]);

  useEffect(() => {
    // bubblesRef.current = [];
    setLoading(false);
  }, [isOpen]);

  const charactersInFrame = useMemo(() => {
    return useCharacter.filter((c) =>
      item?.characters.some((char) => char.characterUuid === c.uuid)
    );
  }, [item?.characters, useCharacter]);

  const hasItemBlank = bubbleForm.some((b) => b.content?.trim()?.length === 0);

  useEffect(() => {
    if (selectedTab === "bubble") {
      if (selectedIndex === undefined) setSelectedIndex(0);
      setSelectedItemIndex(undefined);
    } else if (selectedTab === "text") {
      setSelectedIndex(undefined);
    } else {
      setSelectedIndex(undefined);
      setSelectedItemIndex(undefined);
    }
  }, [selectedIndex, selectedItemIndex, selectedTab]);

  useEffect(() => {
    if (selectedIndex !== undefined) setSelectedTab("bubble");
  }, [selectedIndex]);

  useEffect(() => {
    if (!item) return;
    setEditState({
      left: 0,
      top: 0,
      width: item?.images[item?.imageIndex]?.imageWidth || SceneConstant.originalWidth,
      height: item?.images[item?.imageIndex]?.imageHeight || SceneConstant.originalHeight,
      angle: 0,
      originalImage: item.images[item.imageIndex]?.image,
      cropX: 0,
      cropY: 0,
      cropWidth: item?.images[item?.imageIndex]?.imageWidth || SceneConstant.originalWidth,
      cropHeight: item?.images[item?.imageIndex]?.imageHeight || SceneConstant.originalHeight,
      finishImage: item.images[item.imageIndex]?.image,
    });
  }, [item]);

  const selectedText = listForm.find((p) => p.zIndex === selectedItemIndex) as IText;

  return (
    <ModalUI
      id="ModalEditBubble"
      isOpen={isOpen}
      onClose={onClose}
      bCloseBtn={false}
      className="min-w-[1200px] h-[880px] !overflow-auto p-5 scrollbar-none"
    >
      <div className="grid h-full items-center">
        <div className="flex flex-row gap-8">
          <div
            className="relative"
            style={{
              width: SceneConstant.originalWidth,
              height: item?.imageHeight || SceneConstant.originalHeight,
              minWidth: SceneConstant.originalWidth,
              minHeight: SceneConstant.originalHeight,
            }}
          >
            {editState === undefined ? null : selectedTab === "edit" ? (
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
              />
            ) : (
              <EditableScene
                forwardedRef={bubblesRef}
                isOpen={isOpen}
                imageUrl={image || ""}
                bubbles={bubbleForm}
                listItem={listForm}
                selectedItemIndex={selectedItemIndex}
                selectedTab={selectedTab}
                setSelectedIndex={setSelectedIndex}
                handleDeleteItem={handleDeleteItem}
                handleChangeItem={handleChangeItem}
                setSelectedItemIndex={setSelectedItemIndex}
                setSelectedTab={setSelectedTab}
                imageHeight={item?.images[item?.imageIndex]?.imageHeight}
                // imageWidth={item?.images[item?.imageIndex]?.imageWidth}
                height={item?.images[item?.imageIndex]?.imageHeight}
                imageWidth={item?.images[item?.imageIndex]?.imageWidth}
                editState={editState}
                setEditState={setEditState}
              />
            )}
          </div>
          <div className="flex flex-col gap-4 w-full h-auto overflow-auto">
            <div className="flex gap-3 border-b w-fit">
              <button
                onClick={() => setSelectedTab("bubble")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "bubble",
                })}
              >
                Bubble
              </button>
              <button
                onClick={() => setSelectedTab("text")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "text",
                })}
              >
                Text
              </button>
              <button
                onClick={() => setSelectedTab("image")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "image",
                })}
              >
                Image
              </button>
              <button
                onClick={() => setSelectedTab("edit")}
                className={classNames({
                  "border-b border-gray-700 font-bold": selectedTab === "edit",
                })}
              >
                Edit
              </button>
            </div>
            {selectedTab === "bubble" && (
              <>
                <div className="">
                  <Button
                    disabled={hasItemBlank || isGenerating}
                    className="btn btn-primary px-6 py-2 rounded-lg gap-2"
                    onClick={() => handleAdd()}
                  >
                    <PlusIconWhite className="w-4 h-4" />
                    Add Dialogue bubble
                  </Button>
                </div>
                {selectedIndex !== undefined && bubbleForm?.length ? (
                  <FormBubble
                    key={selectedIndex}
                    indexBubble={selectedIndex}
                    charactersInFrame={charactersInFrame}
                    bubbles={bubbleForm}
                    onChange={handleChange}
                    onDelete={handleDelete}
                    isGenerating={isGenerating}
                  />
                ) : null}
              </>
            )}
            {selectedTab === "text" && (
              <>
                <div className="">
                  <Button
                    disabled={isGenerating}
                    className="btn btn-primary px-6 py-2 rounded-lg gap-2"
                    onClick={() => handleAddText()}
                  >
                    <PlusIconWhite className="w-4 h-4" />
                    Add Text
                  </Button>
                </div>
                {selectedItemIndex !== undefined && selectedText?.fontFamily && (
                  <FormText
                    index={selectedItemIndex}
                    text={selectedText}
                    onChange={handleChangeItem}
                    onDelete={handleDeleteItem}
                    isGenerating={isGenerating}
                  />
                )}
              </>
            )}
            {selectedTab === "image" && (
              <FormImage
                isGenerating={isGenerating}
                handleAddEffect={handleAddEffect}
                uploadedEffectsRef={uploadedEffectsRef}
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
              />
            )}
          </div>
        </div>
        <div className="flex justify-center mt-4 gap-2">
          <Button
            disabled={loading || isGenerating || hasItemBlank}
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
    dialogueUuid: b.dialogueUuid,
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
