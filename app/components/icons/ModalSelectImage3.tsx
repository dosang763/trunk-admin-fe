import axios from "axios";
import classNames from "classnames";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AIChapterService3 } from "../../API/AIChapterService3";
import { Character3, Cut } from "../../API/AIChapterService3.type";
import { FileService } from "../../API/FileService";
import { StoryService } from "../../API/StoryService";
import { preview3Actions } from "../../features/ai-webtoon/preview3/preview3Slice";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import useOutsideClick from "../../hooks/useOutsideClick";
import { downloadImageFromUrl } from "../../utils/utils";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import ImageItem from "../commons/ImageItem";
import CutImageSlider from "../CutImageSlider";
import ModalDownImage from "../ModalDownImage";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";
import { modalSliceActions } from "@/app/features/modal/modal";
interface ImageModalProps {
  item: Cut;
  useCharacter: Character3[];
  isOpen: boolean;
  onClose: () => void;
  selectedIndex: number;
  cutId?: string;
  onImageSelect: (index: number) => void;
  idImage: number;
  index: number;
  fetchListFrame: () => Promise<void>;
  isGenerating?: boolean;
}

const ModalSelectImage: React.FC<ImageModalProps> = ({
  item,
  isOpen,
  onClose,
  selectedIndex,
  cutId,
  onImageSelect,
  index,
  fetchListFrame,
  isGenerating = false,
}) => {
  const dispatch = useAppDispatch();
  const images = item.images;
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [currentIndex, setCurrentIndex] = React.useState<number>(selectedIndex);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState<"jpg" | "png">("jpg");
  const [isTooltipVisible, setIsTooltipVisible] = useState<{ [key: number]: boolean }>({});
  const [translatedTexts, setTranslatedTexts] = useState<{ [key: number]: string }>({});
  const [isTranslating, setIsTranslating] = useState<{ [key: number]: boolean }>({});
  const rfTranslate = useRef<HTMLDivElement>(null);
  const [isBackgroundSliderOpen, setIsBackgroundSliderOpen] = useState(false); // Add state for modal
  const [isMultipleDelete, setIsMultipleDelete] = useState(false);
  const [listCheckedDelete, setListCheckedDelete] = useState<number[]>([]);

  useEffect(() => {
    if (currentIndex !== selectedIndex) {
      setCurrentIndex(currentIndex);
    } else {
      setCurrentIndex(selectedIndex);
    }
  }, [currentIndex, selectedIndex]);

  const handleDone = async () => {
    if (cutId) {
      try {
        setIsLoading(true);
        onImageSelect(currentIndex);
        const res = await AIChapterService3.selectImageCut(Number(cutId), {
          imageIndex: currentIndex,
        });

        if (res) {
          onClose();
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
              description: "Generate failed",
              type: "danger",
            })
          );
        }
        onClose();
      } finally {
        setIsLoading(false);
      }
    }
  };

  const exportToImage = async (selectedOption: "image_dialogue" | "edited" | "image") => {
    let imageUrl = "";
    switch (selectedOption) {
      case "image_dialogue":
        imageUrl = images[currentIndex].finishedImage;
        break;
      case "edited":
        imageUrl = images[currentIndex]?.editImage || images[currentIndex].image;
        break;
      case "image":
        imageUrl = images[currentIndex].image;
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
        selectedOption === "edited" && images[currentIndex]?.editConfig?.top
          ? images[currentIndex].editConfig
          : undefined
      );
    } catch (error) {
      console.error("Error exporting image:", error);
    } finally {
      setIsExporting(false);
      setShowExportModal(false);
    }
  };

  const handleExportClick = (type: "jpg" | "png") => {
    const frame = {
      ...item,
      images: item.images.map((img, index) =>
        index === item.imageIndex ? { ...images[currentIndex] } : img
      ),
    };
    dispatch(preview3Actions.setCut(frame));

    setExportType(type);
    setShowExportModal(true);
  };

  const handleDeleteImages = async (indices: number[]) => {
    try {
      setIsLoading(true);
      const indexes = images.map((_, index) => index);
      const markedValue = indexes[item.imageIndex];

      const newList = indexes.filter((_, idx) => !indices.includes(idx));
      const newImageIndex = newList.indexOf(markedValue) === -1 ? 0 : newList.indexOf(markedValue);

      await Promise.all([
        AIChapterService3.deleteMultipleImageCut(Number(cutId), {
          imageIndices: indices,
        }),
        AIChapterService3.selectImageCut(Number(cutId), {
          imageIndex: newImageIndex,
        }),
      ]);
      if (currentIndex !== newImageIndex) {
        setCurrentIndex(currentIndex);
      } else {
        setCurrentIndex(newImageIndex);
      }
      setIsMultipleDelete(false);
      setListCheckedDelete([]);
      await fetchListFrame();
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
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    if (files[0]) {
      const img = new window.Image();
      img.onload = async function () {
        const height = img.height;
        const width = img.width;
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

        try {
          setIsLoading(true);
          const resUpload = await FileService.uploadContentImage({
            file: files[0],
            server: AiWebtoonContentImageServerType.AI_SERVER,
          });

          const imageUrl = resUpload.data.data.publicUrl;
          const res = await AIChapterService3.addImageSelectCut(Number(cutId), {
            image: imageUrl,
            imageHeight: height,
            imageWidth: width,
          });
          if (res) {
            await AIChapterService3.selectImageCut(Number(cutId), {
              imageIndex: item.imageIndex + 1,
            });
          }

          setCurrentIndex(currentIndex + 1);
          await fetchListFrame();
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
          setIsLoading(false);
        }
      };
      img.src = URL.createObjectURL(files[0]);
    }
  };
  const handleTranslation = useCallback(async (index: number, prompt: string) => {
    setIsTranslating((prev) => ({ ...prev, [index]: true }));
    try {
      const response = await StoryService.translateStory("English", "Korean", prompt);
      if (response && response.data && response.data.data.content) {
        setTranslatedTexts((prev) => ({ ...prev, [index]: response.data.data.content }));
      } else {
        console.error("Translation response is invalid:", response);
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslating((prev) => ({ ...prev, [index]: false }));
    }
  }, []);

  // Update the onClick handler to close other tooltips
  const handleTooltipClick = (index: number, prompt: string) => {
    setIsTooltipVisible({ [index]: true }); // Close all other tooltips
    handleTranslation(index, prompt);
  };

  useOutsideClick({
    ref: rfTranslate,
    handler: () => setIsTooltipVisible((prev) => ({ ...prev, [currentIndex]: false })),
  });
  useEffect(() => {
    if (isTooltipVisible[currentIndex]) {
      handleTranslation(currentIndex, item?.images[currentIndex].prompt || "");
    }
  }, [handleTranslation, isTooltipVisible, currentIndex, item?.images]);

  const handleImageClick = () => {
    setIsBackgroundSliderOpen(true); // Open the BackgroundSliderModal
  };

  const onCheckedDelete = useCallback(
    (index: number) => {
      setListCheckedDelete((prev) => {
        if (prev.includes(index)) {
          return prev.filter((i) => i !== index);
        } else {
          return [...prev, index];
        }
      });
    },
    [setListCheckedDelete]
  );

  const handleOpenConfirmDeleteImages = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Are you sure you want to delete the selected images?",
        onActionHandler: () => handleDeleteImages(listCheckedDelete),
        confirmText: "Delete",
        cancelText: "Cancel",
        customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
      })
    );
  }, [dispatch, handleDeleteImages, listCheckedDelete]);

  return (
    <>
      <ModalUI
        isOpen={isOpen}
        onClose={onClose}
        className="w-[1192px] max-h-[90vh] overflow-y-auto modal-select-image-3"
      >
        <div className="bg-white p-4 pt-0 rounded overflow-auto">
          <div className="flex justify-between mb-[10px]">
            <div className="flex gap-2">
              <Button
                disabled={
                  isLoading ||
                  isGenerating ||
                  (isMultipleDelete && listCheckedDelete.length === 0) ||
                  images.length <= listCheckedDelete.length
                }
                onClick={() => {
                  if (!isMultipleDelete) {
                    setIsMultipleDelete(true);
                  } else {
                    handleOpenConfirmDeleteImages();
                  }
                }}
                className="btn btn-primary btn-md w-[124px]"
              >
                {isMultipleDelete ? "Delete" : "Delete Multiple"}
              </Button>
              {isMultipleDelete && (
                <>
                  <Button
                    onClick={() => {
                      if (isMultipleDelete) {
                        setIsMultipleDelete(false);
                        setListCheckedDelete([]);
                      }
                    }}
                    disabled={isLoading || isGenerating}
                    className={classNames(
                      "btn btn-secondary btn-md w-[124px]",
                      !isMultipleDelete ? "opacity-50 cursor-not-allowed" : ""
                    )}
                  >
                    Deselect All
                  </Button>
                </>
              )}
            </div>
            <div>
              <input
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleUploadImage}
                className="hidden"
                id="upload-image-input"
                disabled={isLoading || isGenerating}
              />
              <label
                htmlFor="upload-image-input"
                className={classNames(
                  "cursor-pointer btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]",
                  isLoading || isGenerating
                    ? "hover:cursor-not-allowed hover:opacity-25 hover:bg-[#EDA09C]"
                    : ""
                )}
              >
                Upload
              </label>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-[20px]">
            {images.map((image, index) => (
              <ImageItem
                key={index}
                image={image}
                index={index}
                isSelected={index === currentIndex}
                currentIndex={currentIndex}
                isTooltipVisible={isTooltipVisible}
                isTranslating={isTranslating}
                translatedTexts={translatedTexts}
                rfTranslate={rfTranslate}
                setCurrentIndex={setCurrentIndex}
                handleImageClick={handleImageClick}
                handleDeleteImage={(index) => handleDeleteImages([index])}
                handleTooltipClick={handleTooltipClick}
                setIsTooltipVisible={setIsTooltipVisible}
                isDisabledDelete={images.length === 1 || isLoading || isGenerating}
                isLoading={isLoading}
                isMultipleDelete={isMultipleDelete}
                listCheckedDelete={listCheckedDelete}
                onCheckedDelete={onCheckedDelete}
              />
            ))}
          </div>

          <div className="flex justify-center mt-[20px] gap-[20px]">
            <Button
              onClick={() => handleExportClick("jpg")}
              className="btn btn-md btn-primary"
              disabled={isExporting || isLoading}
            >
              {"JPG Download"}
            </Button>
            <Button
              onClick={() => handleExportClick("png")}
              className="btn btn-md btn-primary"
              disabled={isExporting || isLoading}
            >
              {"PNG Download"}
            </Button>
            <Button
              disabled={isLoading || isGenerating}
              onClick={handleDone}
              className="btn btn-primary btn-md w-[124px]"
            >
              Done
            </Button>
            <Button
              disabled={isLoading}
              onClick={onClose}
              className="btn btn-secondary btn-md w-[124px]"
            >
              Cancel
            </Button>
          </div>
        </div>
      </ModalUI>

      {/* Add Export Modal */}
      {showExportModal && (
        <ModalDownImage
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          onConfirm={(selectedOption) => exportToImage(selectedOption)}
          type={exportType}
        />
      )}

      {isBackgroundSliderOpen && (
        <CutImageSlider
          isOpen={isBackgroundSliderOpen}
          onClose={() => setIsBackgroundSliderOpen(false)}
          startIndex={currentIndex}
          images={images}
        />
      )}
    </>
  );
};

export default ModalSelectImage;
