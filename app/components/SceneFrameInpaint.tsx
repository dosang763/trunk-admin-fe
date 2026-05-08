import axios from "axios";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { HTMLAttributes, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Status } from "../API/AIChapterService.type";
import { AIChapterService3 } from "../API/AIChapterService3";
import {
  AIWebtoonStory,
  Character3,
  Cut,
  IBorderConfig,
  Image as ImportedImage,
  SceneFrame3,
} from "../API/AIChapterService3.type";
import { FileService } from "../API/FileService";
import { SceneConstant } from "../constants/scene";
import { preview3Actions } from "../features/ai-webtoon/preview3/preview3Slice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { downloadImageFromUrl, resizeTextareaByContent } from "../utils/utils";
import { isEmpty } from "../utils/validate";
import { Button } from "./bases/Button";
import SwitchButton from "./bases/SwitchButton";
import EditBubble from "./icons/EditBuble";
import { FontSettings } from "./ListChapById3";
import ModalDownImage from "./ModalDownImage";
import { BubbleDetail } from "./modals/modal-edit-bubble3/Bubbles3";
import { IImageState } from "./modals/modal-edit-bubble3/EditArea";
import ModalEditBubble from "./modals/modal-edit-bubble3/ModalEditBubble";
import InpanintModal from "./modals/modal-image3/InpanintModal";
import ModalSelectBG from "./modals/modal-image3/ModalSelectBG";

const SceneInpaint3 = dynamic(() => import("./modals/modal-edit-bubble3/SceneInpaint3"), {
  ssr: false,
});

const SceneFrameInpaint = memo(
  ({
    index,
    itemCut,
    itemScene,
    listCharacter,
    onChange,
    fetchListFrame,
    useCharacter,
    uploadedEffectsRef,
    chapterId,
    fontSettings,
    onStopInpaint,
    isCollapseOpen,
    onDelete,
    aiWebtoonStory,
    configBorderDefault,
    ...props
  }: {
    index: number;
    itemCut: Cut;
    itemScene: SceneFrame3;
    listCharacter: Character3[];
    onChange: (update: Cut) => void;
    fetchListFrame: () => Promise<void>;
    useCharacter: Character3[];
    uploadedEffectsRef: React.MutableRefObject<string[]>;
    chapterId?: number;
    isCollapseOpen: boolean;
    onDelete: (index: number, item: Cut) => Promise<void>;
    fontSettings: FontSettings;
    onStopInpaint: (index: number, item: Cut) => Promise<void>;
    aiWebtoonStory?: AIWebtoonStory;
    configBorderDefault: IBorderConfig | null;
  } & Omit<HTMLAttributes<HTMLDivElement>, "onChange">) => {
    const dispatch = useAppDispatch();
    const [editingImage, setEditingImage] = useState<ImportedImage>();

    const router = useRouter();
    const { idImage3 } = router.query;

    // const { ref, inView } = useInView({
    //     threshold: 0.1, // Trigger when 10% of the component is in view
    // });

    // const bubblesRef = useRef<BubbleDetail[]>([]);

    const [exportType, setExportType] = useState<"jpg" | "png">("jpg");

    const [isExporting, setIsExporting] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);

    const isGenerated = itemCut.statusGenerateImage === Status.Generated;
    const isGenerating = itemCut.statusGenerateImage === Status.Generating;

    const descriptionRef = useRef<HTMLTextAreaElement | null>(null);
    const generalPromptRef = useRef<HTMLTextAreaElement | null>(null);

    const characterDescRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [firstOpen, setFirstOpen] = useState(true);

    // Sate UI
    const isRegGenerating = itemCut.statusGenerateImage === Status["Reg-generating"];
    const isSaving = itemCut.statusGenerateImage === Status.Saving;
    const isNotGenerated =
      itemCut.statusGenerateImage === Status.NotGenerated || isEmpty(itemCut.statusGenerateImage);

    const hasAction = useMemo(() => isRegGenerating || isSaving, [isRegGenerating, isSaving]);

    // Add this check for empty dialogue content
    const [switchChecked, setSwitchChecked] = useState(itemCut.isPreview);
    const [switchLoading, setSwitchLoading] = useState(false);

    const classScene = `scene-${uuidv4()}`;
    const [isSelectBGModalOpen, setIsSelectBGModalOpen] = useState(false);

    const [selectedBGImage, setSelectedBGImage] = useState<string | null>(null);
    const [selectIdBG, setSelectIdBG] = useState<number | null>(null);
    const [selectIdCutInpaint, setSelectIdCutInpaint] = useState<number | null>(null);

    const [selectedFrame, setSelectedFrame] = useState<Cut>();
    const [isModalInpaintOpen, setIsModalInpaintOpen] = useState(false);

    const [isUploading, setIsUploading] = useState(false);

    const [initialTab, setInitialTab] = useState<"inpainted" | "new">("inpainted");

    const handleInpaintClick = () => {
      setFirstOpen(true);
      setSelectedFrame(itemCut);
      setInitialTab("new");
      setIsModalInpaintOpen(true);
    };

    const handleSelectImageClick = () => {
      setFirstOpen(true);
      setSelectedFrame(itemCut);
      setInitialTab("inpainted");
      setIsModalInpaintOpen(true);
    };

    const bubblesList = useMemo(() => {
      if (itemCut.images.length === 0) return [];
      editingImage; // Fix: Reselect image -> re-compute bubblesList

      return (itemCut.images[itemCut.imageIndex]?.bubbles || [])?.map((coor: any, idx: number) => {
        const i: BubbleDetail = {
          characterUuid: coor.characterUuid,

          content: coor.content,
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

          // TODO
          // ...(idx === 0
          //     ? {
          //           bubbleWidth: 200,
          //           bubbleHeight: 100,
          //           fontWeight: "bold",
          //           fontStyle: "italic",
          //           bubbleBackgroundColor: "rgba(0, 132, 255, 0.9)",
          //           bubbleBorderColor: "rgba(162, 255, 0, 0.9)",
          //       }
          //     : {
          //           bubbleWidth: "auto",
          //           bubbleHeight: "auto",
          //       }),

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
    }, [itemCut.imageIndex, itemCut.images, editingImage]);

    const listItem = useMemo(() => {
      if (itemCut.images.length === 0) return [];

      const effects = itemCut.images[itemCut.imageIndex]?.effects || [];
      const texts = itemCut.images[itemCut.imageIndex]?.texts || [];

      const group = [...effects, ...texts].map((item, idx) =>
        item.zIndex === undefined ? { ...item, zIndex: idx } : item
      );

      return group.sort((a, b) => a.zIndex - b.zIndex);
    }, [itemCut.imageIndex, itemCut.images]);

    const updateCoordinates = useCallback(
      async (
        images: ImportedImage[],
        setLoading: (value: React.SetStateAction<boolean>) => void,
        avatarUrl: string,
        borderConfig: IBorderConfig
      ) => {
        if (!itemScene.id || !idImage3) return;
        try {
          // Add empty arrays for texts and effects to each image

          const imagesWithEmptyArrays = images.map((image) => ({
            ...image,
          }));
          const res = await AIChapterService3.editImageCut(itemCut.id, {
            bubbles: imagesWithEmptyArrays[itemCut.imageIndex]?.bubbles,
            effects: imagesWithEmptyArrays[itemCut.imageIndex]?.effects,
            texts: imagesWithEmptyArrays[itemCut.imageIndex]?.texts,
            editConfig: imagesWithEmptyArrays[itemCut.imageIndex]?.editConfig as IImageState,
            finishedImage: imagesWithEmptyArrays[itemCut.imageIndex]?.finishedImage,
            editImage: imagesWithEmptyArrays[itemCut.imageIndex]?.editImage,
            borderConfig,
          });
          if (res) {
            await fetchListFrame();
            setEditingImage(undefined);
          }
        } catch (error) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Edit bubble failed",
              description: "",
              type: "danger",
            })
          );
          throw error;
        } finally {
          setLoading(false);
        }
      },
      [itemScene.id, idImage3, itemCut.id, itemCut.imageIndex, fetchListFrame, dispatch]
    );

    const handleExportClick = (type: "jpg" | "png") => {
      dispatch(preview3Actions.setCut(itemCut));

      setExportType(type);
      setShowExportModal(true);
    };

    const imageCut = useMemo(() => {
      return itemCut.images[itemCut.imageIndex] || {};
    }, [itemCut]);

    const exportToImage = async (selectedOption: "image_dialogue" | "edited" | "image") => {
      let imageUrl = "";
      switch (selectedOption) {
        case "image_dialogue":
          imageUrl = imageCut.finishedImage;
          break;
        case "edited":
          imageUrl = imageCut.editImage || imageCut.image;
          break;
        case "image":
          imageUrl = imageCut.image;
          break;
        default:
          break;
      }

      if (!imageUrl) return;

      setIsExporting(true);
      try {
        await downloadImageFromUrl(
          imageUrl,
          exportType,
          `Cut ${index + 1}.${exportType}`,
          selectedOption === "edited" && imageCut?.editConfig?.top ? imageCut.editConfig : undefined
        );
      } catch (error) {
        console.error("Error exporting image:", error);
      } finally {
        setIsExporting(false);
        setShowExportModal(false);
      }
    };

    const handleOnChangePreviewStatus = () => {
      if (!chapterId || !itemCut.id) return;
      setSwitchLoading(true);
      AIChapterService3.updatePreviewCut3(itemCut.id)
        .then((res) => setSwitchChecked((prev) => !prev))
        .finally(() => {
          setSwitchLoading(false);
        });
    };

    useEffect(() => {
      setSwitchChecked(itemCut.isPreview);
    }, [itemCut.isPreview]);

    useEffect(() => {
      if (isCollapseOpen) {
        // Resize all textareas when the collapse is opened
        if (generalPromptRef.current) {
          resizeTextareaByContent(generalPromptRef.current);
        }
        characterDescRefs.current.forEach((ref) => {
          if (ref) {
            resizeTextareaByContent(ref);
          }
        });
        if (descriptionRef.current) {
          resizeTextareaByContent(descriptionRef.current);
        }
      }
    }, [isCollapseOpen, itemCut]); // Add dialogues to dependencies if they affect textarea content

    // Add state for ModalSelectBG visibility

    // Function to handle background image selection
    const handleBGImageSelect = async (bg: string) => {
      setSelectedBGImage(bg);
      setIsSelectBGModalOpen(false);
      if (selectIdBG === null) return;
      try {
        const res = await AIChapterService3.selectBackgroundInpaint(selectIdBG, {
          bgImage: bg,
        });
        if (res) {
          await fetchListFrame();
        }
      } catch (error) {
        console.error("Error selecting background:", error);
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
              description: "Delete failed",
              type: "danger",
            })
          );
        }
      }
    };

    const handleUploadBG = async (event: React.ChangeEvent<HTMLInputElement>, cutId: number) => {
      const files = event.target.files;
      if (!files) return;

      if (files[0]) {
        const img = new window.Image();
        img.onload = async function () {
          const width = img.width;
          const height = img.height;

          // Check if the image width exceeds 668px
          if (width > 688 || height < 200 || width < 200) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Upload Error",
                description: "Upload Image exceeds size restrictions. Please try again.",
                type: "danger",
              })
            );
            return;
          }

          setIsUploading(true); // Start loading

          try {
            const resUpload = await FileService.uploadContentImage({
              file: files[0],
            });
            const avatarUrl = resUpload.data.data.publicUrl;

            // Use the passed cutId directly here
            const res = await AIChapterService3.selectBackgroundInpaint(cutId, {
              bgImage: avatarUrl,
            });
            if (res) {
              await fetchListFrame();
            }
          } catch (error) {
            console.error("Error uploading image:", error);
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Error",
                description: "Upload failed",
                type: "danger",
              })
            );
          } finally {
            setIsUploading(false); // End loading
          }
        };
        img.src = URL.createObjectURL(files[0]);
      }
    };

    const handleDeleteBG = async (idCut: number) => {
      if (!idCut) return;
      try {
        const res = await AIChapterService3.deleteImageSelectInpaint(idCut);
        if (res) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Success",
              description: "Delete background successfully",
              type: "success",
            })
          );
          await fetchListFrame();
        }
      } catch (error) {
        console.error("Error deleting background:", error);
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
              description: "Save failed",
              type: "danger",
            })
          );
        }
      }
    };

    const dataInit = useMemo(() => {
      return itemCut.images[itemCut?.imageIndex];
    }, [itemCut]);

    return (
      <>
        <div className="flex items-center mb-[12px] gap-4">
          <p className="text-[20px] font-bold">Cut {index + 1}</p>
          <SwitchButton
            disabled={!chapterId || !itemCut.id}
            checked={switchChecked}
            onClick={handleOnChangePreviewStatus}
            className="w-[50px] h-[28px]"
          />
        </div>
        <div
          className="grid gap-3 w-full mb-[20px]"
          style={{ gridTemplateColumns: `${SceneConstant.originalWidth}px 1fr` }}
          {...props}
          // ref={ref}
        >
          <>
            {editingImage ? (
              <ModalEditBubble
                idImage={Number(idImage3)}
                key={editingImage?.image}
                isOpen={!!editingImage}
                bubbles={bubblesList}
                useCharacter={useCharacter}
                item={itemCut}
                image={editingImage?.image}
                listItem={listItem}
                onClose={() => setEditingImage(undefined)}
                updateCoordinates={updateCoordinates}
                uploadedEffectsRef={uploadedEffectsRef}
                fontSettings={fontSettings}
                aiWebtoonStory={aiWebtoonStory}
                configBorderDefault={configBorderDefault}
                dataInit={dataInit}
              />
            ) : null}
            <div className="flex relative group">
              {/* <div className={isGenerated ? "" : "hidden"}>
                    {isImageLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-200 bg-opacity-50">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    )}
                </div> */}

              <div className="flex flex-col items-center gap-2">
                {itemCut.images && itemCut.images.length > 0 && isGenerated && (
                  <>
                    <div
                      className="relative border rounded-md"
                      style={{
                        width: SceneConstant.originalWidth,
                        height:
                          itemCut.images[itemCut.imageIndex]?.editConfig?.frameHeight ||
                          itemCut.images[itemCut.imageIndex]?.imageHeight,
                      }}
                    >
                      <div
                        className="absolute top-2 right-2 z-[21]"
                        onClick={() => {
                          setEditingImage(itemCut.images[itemCut.imageIndex]);
                        }}
                      >
                        <EditBubble />
                      </div>
                      <SceneInpaint3
                        classScene={`${classScene} border-none`}
                        isOpen={true}
                        itemCut={itemCut}
                        bubbles={bubblesList}
                        listItem={listItem}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        className="btn btn-md btn-secondary w-[100px]"
                        onClick={handleSelectImageClick}
                      >
                        Select Image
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
                    </div>
                  </>
                )}
              </div>
              <div
                className={
                  isGenerated
                    ? "hidden"
                    : "w-[700px] h-[700px] bg-gray-200 flex flex-col items-center justify-center"
                }
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                    <p className="mt-2">Generating</p>
                  </>
                ) : (
                  <p className="mt-2">Not Generated</p>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <div className="flex gap-2">
                <Button
                  className="btn btn-primary btn-md w-[124px]"
                  onClick={() => {
                    setIsSelectBGModalOpen(true);
                    setSelectIdBG(itemCut.id);
                  }}
                >
                  Select BG
                </Button>

                <div>
                  <Button
                    className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md"
                    onClick={() => {
                      setSelectIdCutInpaint(itemCut.id);
                      document.getElementById(`file-input-inpaint-${itemCut.id}`)?.click();
                    }}
                    disabled={isUploading}
                  >
                    Upload
                  </Button>
                  <input
                    id={`file-input-inpaint-${itemCut.id}`}
                    type="file"
                    accept=".jpg, .png"
                    style={{ display: "none" }}
                    onChange={(event) => {
                      handleUploadBG(event, Number(selectIdCutInpaint));
                    }}
                  />
                </div>
                <Button
                  className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md "
                  onClick={async () => {
                    await onDelete(index, itemCut);
                  }}
                  disabled={isGenerating || hasAction}
                >
                  Delete
                </Button>
                {isGenerating && (
                  <Button
                    className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md "
                    onClick={() => onStopInpaint(index, itemCut)}
                  >
                    Stop Generate
                  </Button>
                )}
              </div>
              {itemCut.bgImage && (
                <div className="mt-4">
                  <div className=" relative group w-[250px] h-auto">
                    <img src={itemCut.bgImage} alt="" width="250px" height="270px" />
                  </div>

                  <Button
                    className="btn btn-primary btn-md w-[124px] mt-4"
                    onClick={handleInpaintClick}
                  >
                    Inpaint
                  </Button>
                </div>
              )}
            </div>
            {isModalOpen && (
              <InpanintModal
                isOpen={isModalInpaintOpen}
                onClose={() => setIsModalInpaintOpen(false)}
                cut={selectedFrame}
                listCharacter={listCharacter}
                onBgSelect={(newIndex) => {
                  onChange({ ...itemCut, imageIndex: newIndex });
                }}
                fetchListFrame={fetchListFrame}
                initialTab={initialTab}
              />
            )}
          </>
        </div>

        {/* Render ModalSelectBG */}
        {isSelectBGModalOpen && (
          <ModalSelectBG
            isOpen={isSelectBGModalOpen}
            onClose={() => setIsSelectBGModalOpen(false)}
            listBG={itemScene.images}
            onImageSelect={handleBGImageSelect}
          />
        )}

        {/* Export Modal */}
        {showExportModal && (
          <ModalDownImage
            isOpen={showExportModal}
            onClose={() => setShowExportModal(false)}
            onConfirm={(selectedOption) => exportToImage(selectedOption)}
            type={exportType}
          />
        )}

        <InpanintModal
          isOpen={isModalInpaintOpen}
          onClose={() => setIsModalInpaintOpen(false)}
          cut={selectedFrame}
          listCharacter={listCharacter}
          onBgSelect={(newIndex) => {
            onChange({ ...itemCut, imageIndex: newIndex });
          }}
          fetchListFrame={fetchListFrame}
          initialTab={initialTab}
        />
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.index === nextProps.index &&
      prevProps.itemCut === nextProps.itemCut &&
      prevProps.itemScene === nextProps.itemScene &&
      prevProps.listCharacter === nextProps.listCharacter &&
      prevProps.chapterId === nextProps.chapterId &&
      prevProps.fontSettings === nextProps.fontSettings &&
      prevProps.aiWebtoonStory === nextProps.aiWebtoonStory &&
      prevProps.configBorderDefault === nextProps.configBorderDefault
    );
  }
);

SceneFrameInpaint.displayName = "SceneFrameItem3";

export default SceneFrameInpaint;
