import { AIChapterService2 } from "@/app/API/AIChapterService2";
import { Characters2, IResGetByIDChapter2, SceneFrame2 } from "@/app/API/AIChapterService2.type";
import { SceneConstant } from "@/app/constants/scene";
import { previewActions } from "@/app/features/ai-webtoon/preview/previewSlice";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { exportScene } from "@/app/utils/utils";
import classNames from "classnames";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { DragDropContext, Draggable, Droppable, DropResult } from "react-beautiful-dnd";
import { v4 as uuidv4 } from "uuid";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";
import CloseIcon from "../../icons/CloseIcon";
import ColorPickerIcon from "../../icons/ColorPickerIcon";
import ModalDownImage from "../../ModalDownImage";
import { BubbleDetail } from "../modal-edit-bubble/Bubbles";

const Scene = dynamic(() => import("../modal-edit-bubble/Scene"), { ssr: false });

interface ModalPreviewProps {
  isOpen: boolean;
  useCharacter: Characters2[];
  listFrame: SceneFrame2[];
  color: string;
  data?: IResGetByIDChapter2;
  onClose: () => void;
  setIsOpenSetColor: React.Dispatch<React.SetStateAction<boolean>>;
}

const ModalPreview: React.FC<ModalPreviewProps> = ({
  isOpen,
  useCharacter,
  listFrame,
  color = "#FFFFFF",
  data,
  onClose,
  setIsOpenSetColor,
}) => {
  const SafeDragDropContext = DragDropContext as unknown as React.ComponentType<any>;
  const SafeDroppable = Droppable as unknown as React.ComponentType<any>;
  const SafeDraggable = Draggable as unknown as React.ComponentType<any>;

  const chapteruuId = `scene-${uuidv4()}`;
  const [exportType, setExportType] = useState<"jpg" | "png">("jpg");
  const [showExportModal, setShowExportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [listOrderFrame, setListOrderFrame] = useState<SceneFrame2[]>([]);
  const dispatch = useAppDispatch();
  const elementRef = useRef<HTMLDivElement>(null);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return; // If dropped outside the list, do nothing

    const updatedItems = [...listOrderFrame];
    const [movedItem] = updatedItems.splice(result.source.index, 1);
    updatedItems.splice(result.destination.index, 0, movedItem);

    setListOrderFrame(updatedItems);
    dispatch(previewActions.setListFrame(updatedItems));
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      const frames = [...listFrame].sort((a, b) => {
        if (a.orderByPreview === null) return 1;
        if (b.orderByPreview === null) return -1;
        return a.orderByPreview - b.orderByPreview;
      });
      const newOrder = frames.filter((b) => b.isPreview && b.id !== undefined);
      setListOrderFrame(newOrder);
      dispatch(previewActions.setListFrame(newOrder));
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleExportClick = (type: "jpg" | "png") => {
    setExportType(type);
    setShowExportModal(true);
  };

  const exportToImage = async (selectedOption: "image_dialogue" | "edited" | "image") => {
    let element: HTMLElement | null;

    if (selectedOption === "image_dialogue") {
      element = document.querySelector("#preview-scene") as HTMLElement;
    } else {
      element = document.querySelector("#preview-scene") as HTMLElement;
      const element2 = document.querySelector("#preview-scene > ul") as HTMLElement;
      const children = Array.from(element2.children) as HTMLElement[];
      children.forEach((child) => {
        const panel = child.querySelector("#panel") as HTMLElement;
        const cchildren = Array.from(panel.children) as HTMLElement[];
        cchildren.forEach((cc) => {
          if (!cc.classList.contains("comic-panel") && !cc.classList.contains("comic-panel1")) {
            cc.dataset.originalVisibility = cc.style.visibility || "visible";
            cc.style.visibility = "hidden";
          }
        });
      });
    }

    if (!element) return;

    setIsExporting(true);
    try {
      await exportScene(element, exportType, `Chapter ${0 + 1}.${exportType}`);
    } catch (error) {
      console.error("Error exporting image:", error);
    } finally {
      setIsExporting(false);
      setShowExportModal(false);
      if (selectedOption !== "image_dialogue") {
        const element2 = document.querySelector("#preview-scene > ul") as HTMLElement;
        const children = Array.from(element2.children) as HTMLElement[];
        children.forEach((child) => {
          const panel = child.querySelector("#panel") as HTMLElement;
          const cchildren = Array.from(panel.children) as HTMLElement[];
          cchildren.forEach((cc) => {
            if (cc.dataset.originalVisibility !== undefined) {
              cc.style.visibility = cc.dataset.originalVisibility;
              delete cc.dataset.originalVisibility;
            }
          });
        });
      }
    }
  };

  const handleSave = () => {
    if (!data?.id) return;
    const orderData = listOrderFrame.map((f, idx) => ({ frameId: f.id, orderByPreview: idx }));
    AIChapterService2.updateOrderByPreviewScene(data?.id, orderData).then(() => {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Chapter Preview Save",
          description: "Chapter Preview is successfully saved.",
          type: "success",
        })
      );
    });
  };

  return (
    <>
      <ModalUI
        id="ModalPreview"
        isOpen={isOpen}
        onClose={onClose}
        bCloseBtn={false}
        className={classNames(
          "!max-h-[100vh] !rounded-none !p-0",
          color.toUpperCase() === "#FFFFFF" ? "bg-[#FFFFFF]" : "bg-[#000000]"
        )}
      >
        <div className="fixed h-20 w-screen bg-white top-0 left-0 z-50 flex justify-center items-center gap-5 font-bold">
          {data?.aiWebtoonStory?.title}&nbsp;|&nbsp;Chapter {parseInt(data?.chapter || "1")}
          <div
            onClick={onClose}
            className="h-icon-sm w-icon-sm cursor-pointer absolute -translate-y-1/2 top-1/2 right-10"
          >
            <CloseIcon className="fill-icon" />
          </div>
        </div>
        <div
          className="grid h-full mb-20 mt-16 p-0 !overflow-y-auto scrollbar-none"
          style={{ backgroundColor: color, height: "calc(100vh - 160px)" }}
          id={chapteruuId}
          ref={elementRef}
        >
          <SafeDragDropContext onDragEnd={onDragEnd}>
            <SafeDroppable droppableId="list">
              {(provided: any) => (
                <ul
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  style={{
                    listStyle: "none",
                    gap: "6rem",
                  }}
                  className={classNames(
                    "flex flex-col gap-48 py-20",
                    color.toUpperCase() === "#FFFFFF" ? "bg-[#FFFFFF]" : "bg-[#000000]"
                  )}
                >
                  {listOrderFrame.map((item, sortedIndex) => {
                    // const originalIndex = images.length - 1 - sortedIndex;
                    // const isSelected = originalIndex === currentIndex;

                    const getBubblesList = () => {
                      if (item.images.length === 0) return [];

                      return (item.images[item.imageIndex]?.coordinates || [])?.map((coor, idx) => {
                        const dialogue = item.dialogues?.find(
                          (c) => c.dialogueUuid === coor.dialogueUuid
                        );
                        const i: BubbleDetail = {
                          dialogueUuid: coor.dialogueUuid,
                          characterUuid: dialogue?.characterUuid || "",
                          character:
                            useCharacter?.find((c) => c.uuid === dialogue?.characterUuid)
                              ?.character || "",
                          content: dialogue?.content || "",
                          x: coor.coordinate.bubble[0],
                          y: coor.coordinate.bubble[1],
                          tail: {
                            tipX: coor.coordinate.head[0],
                            tipY: coor.coordinate.head[1],
                            midpointX: coor.coordinate.mid[0],
                            midpointY: coor.coordinate.mid[1],
                          },
                          bubbleType: coor.bubbleType,
                          fontFamily: coor.fontFamily,
                          fontSize: coor.fontSize,
                          index: idx,
                          bubbleWidth: coor.bubbleWidth,
                          bubbleHeight: coor.bubbleHeight,
                          fontWeight: coor.fontWeight,
                          fontStyle: coor.fontStyle,
                          bubbleBackgroundColor: coor.bubbleBackgroundColor,
                          bubbleBorderColor: coor.bubbleBorderColor,
                          bubbleFontColor: coor.bubbleFontColor,
                        };
                        return i;
                      }) as BubbleDetail[];
                    };

                    const bubblesList = getBubblesList();
                    const effects = item.images[item.imageIndex]?.effects || [];
                    const texts = item.images[item.imageIndex]?.texts || [];

                    const listItem = [...effects, ...texts].sort((a, b) => a.zIndex - b.zIndex);

                    if (!item.isPreview || !item.id) return null;

                    return (
                      <SafeDraggable key={item.id!} draggableId={item.id!} index={sortedIndex}>
                        {(provided: any) => (
                          <li
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              backgroundColor: color,
                              borderRadius: "4px",
                              cursor: "grab",
                              ...provided.draggableProps.style,
                            }}
                          >
                            <div
                              className="flex bg-white w-[344px] h-[360px]"
                              style={{
                                width: "344px",
                                height:
                                  (item.images[item.imageIndex]?.imageHeight ||
                                    SceneConstant.originalHeight) / 2,
                              }}
                            >
                              <Scene
                                className={"border-none"}
                                isOpen={true}
                                imageUrl={item.images[item.imageIndex]?.image}
                                bubbles={bubblesList}
                                listItem={listItem}
                                scale={1 / 2}
                                // onClick={() => setCurrentIndex(originalIndex)}
                                width={SceneConstant.originalWidth}
                                height={item.images[item.imageIndex]?.imageHeight}
                                imageWidth={item.images[item.imageIndex]?.imageWidth}
                                imageHeight={item.images[item.imageIndex]?.imageHeight}
                              />
                            </div>
                          </li>
                        )}
                      </SafeDraggable>
                    );
                  })}
                  {provided.placeholder}
                </ul>
              )}
            </SafeDroppable>
          </SafeDragDropContext>
        </div>
        <div className="fixed h-20 w-screen bg-white bottom-0 left-0 z-50 flex justify-center items-center gap-5">
          <Button onClick={() => setIsOpenSetColor(true)} className="btn btn-md btn-outline">
            <ColorPickerIcon />
          </Button>
          <Button
            onClick={() => handleExportClick("jpg")}
            className="btn btn-md btn-primary"
            disabled={isExporting}
          >
            {"JPG Download"}
          </Button>
          <Button
            onClick={() => handleExportClick("png")}
            className="btn btn-md btn-primary"
            disabled={isExporting}
          >
            {"PNG Download"}
          </Button>
          <Button onClick={() => handleSave()} className="btn btn-md btn-primary">
            {"Save"}
          </Button>
        </div>
      </ModalUI>
      {showExportModal && (
        <ModalDownImage
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          onConfirm={async (selectedOption) => {
            await exportToImage(selectedOption);
            setShowExportModal(false);
          }}
          type={exportType}
        />
      )}
    </>
  );
};

export default ModalPreview;
