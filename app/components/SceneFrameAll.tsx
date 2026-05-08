import axios from "axios";
import classNames from "classnames";
import { isEmpty } from "lodash";
import { useRouter } from "next/router";
import { HTMLAttributes, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AIChapterService3 } from "../../app/API/AIChapterService3";
import { Status } from "../API/AIChapterService.type";
import { EAIFrameImageSizeType } from "../API/AIChapterService2.type";
import { IReqUploadImageBackground, SceneFrame3 } from "../API/AIChapterService3.type";
import { FileService } from "../API/FileService";
import { SceneConstant } from "../constants/scene";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { resizeTextareaByContent } from "../utils/utils";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";
import { NextArrow, PrevArrow } from "./commons/SliderArrow";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import BackgroundSliderModal from "./modals/BackgroundSliderModal";
import { AiWebtoonContentImageServerType } from "../constants/enumBE";

const IMAGE_SIZE_OPTIONS = [
  { label: "Default", value: EAIFrameImageSizeType.DEFAULT },
  { label: "Vertical", value: EAIFrameImageSizeType.VERTICAL },
  { label: "Horizontal Right", value: EAIFrameImageSizeType.HORIZONTAL_RIGHT },
  { label: "Horizontal Left", value: EAIFrameImageSizeType.HORIZONTAL_LEFT },
] as const;

type ImageSizeType = EAIFrameImageSizeType;

const SceneFrameAll = memo(
  ({
    index,
    item,
    onChange,
    onSave,
    onGen,
    fetchListFrame,
    onSaveForDelete,
    isCollapseOpen,
    sceneId,
    listFrame,
    ...props
  }: {
    index: number;
    item: SceneFrame3;
    onChange: (index: number, item: SceneFrame3 | null) => void;
    onSave: (index: number, item: SceneFrame3) => Promise<void>;
    onSaveForDelete: (index: number, item: SceneFrame3) => Promise<void>;
    onGen?: (index: number, item: SceneFrame3) => Promise<void>;
    fetchListFrame: () => Promise<void>;
    sceneId?: number;
    isCollapseOpen: boolean;
    listFrame: SceneFrame3[];
  } & Omit<HTMLAttributes<HTMLDivElement>, "onChange">) => {
    const dispatch = useAppDispatch();

    const router = useRouter();
    const { idImage3 } = router.query;

    // const bubblesRef = useRef<BubbleDetail[]>([]);

    const [numberOfImages, setNumberOfImages] = useState<string | number>(item.numberOfImages ?? 1);
    const [currentSlide, setCurrentSlide] = useState(0);

    const isGenerated = item.statusGenerateImage === Status.Generated;
    const isGenerating = item.statusGenerateImage === Status.Generating;

    const descriptionRef = useRef<HTMLTextAreaElement | null>(null);
    const promptRef = useRef<HTMLTextAreaElement | null>(null);

    const characterDescRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

    // Sate UI
    const isRegGenerating = item.statusGenerateImage === Status["Reg-generating"];
    const isSaving = item.statusGenerateImage === Status.Saving;
    // const isNotGenerated =
    //     item.statusGenerateImage === Status.NotGenerated || isEmpty(item.statusGenerateImage);

    const hasAction = useMemo(() => isRegGenerating || isSaving, [isRegGenerating, isSaving]);

    // const isGeneralPromptEmpty = !item.generalPrompt.trim();
    // const isDescriptionEmpty = !item.description.trim();

    // Add this check for empty dialogue content
    const [imageSizeType, setImageSizeType] = useState<ImageSizeType>(
      (item.imageSizeType as ImageSizeType) || EAIFrameImageSizeType.DEFAULT
    );

    const [draftImageHeight, setDraftImageHeight] = useState<number | undefined>(undefined);
    const [tempImageHeight, setTempImageHeight] = useState<string>(
      item.height?.toString() ?? "720"
    );
    const [tempImageWidth, setTempImageWidth] = useState<string>(item.width?.toString() ?? "688");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const roundToNearestEightAndValidate = (num: number, max: number, min: number): number => {
      if (num <= 0) return 8; // If 0 or negative, return minimum valid value
      const rounded = Math.round(num / 8) * 8;
      return Math.min(max, Math.max(min, rounded));
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      if (value === "") {
        setTempImageHeight("");
        onChange(index, {
          ...item,
          isDaft: true,
        });
        return;
      }

      if (!/^\d+$/.test(value)) {
        return;
      }

      setTempImageHeight(value);
      onChange(index, {
        ...item,
        isDaft: true,
      });
    };

    const handleHeightBlur = () => {
      if (tempImageHeight === "") {
        return;
      }

      const numValue = parseInt(tempImageHeight, 10);
      const roundedValue = roundToNearestEightAndValidate(numValue, Infinity, 200);
      if (roundedValue < 200) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Height cannot be less than 200",
            type: "danger",
          })
        );
      } else {
        setTempImageHeight(roundedValue.toString());
        onChange(index, {
          ...item,
          isDaft: true,
        });
      }
    };
    const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      if (value === "") {
        setTempImageWidth("");
        onChange(index, {
          ...item,
          isDaft: true,
        });
        return;
      }

      if (!/^\d+$/.test(value)) {
        return;
      }

      setTempImageWidth(value);
      onChange(index, {
        ...item,
        isDaft: true,
      });
    };

    const handleWidthBlur = () => {
      if (tempImageWidth === "") {
        return;
      }

      const numValue = parseInt(tempImageWidth, 10);
      const roundedValue = roundToNearestEightAndValidate(numValue, 688, 200);
      setTempImageWidth(roundedValue.toString());
      onChange(index, {
        ...item,
        isDaft: true,
      });
    };

    const handleSizeTypeChange = (value: ImageSizeType) => {
      setImageSizeType(value);

      if (value === EAIFrameImageSizeType.DEFAULT) {
        setTempImageHeight("720");
        setTempImageWidth("688");
      }

      onChange(index, {
        ...item,
        imageSizeType: value,
        isDaft: true,
      });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;

      try {
        const formData = new FormData();
        const invalidFiles: string[] = [];

        // Check each file's width
        await Promise.all(
          Array.from(files).map((file) => {
            return new Promise<void>((resolve, reject) => {
              const img = new Image();
              img.onload = () => {
                if (img.width > 688 || img.height < 200 || img.width < 200) {
                  invalidFiles.push(file.name);
                }
                resolve();
              };
              img.onerror = reject;
              img.src = URL.createObjectURL(file);
            });
          })
        );

        if (invalidFiles.length > 0) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Upload Error",
              description: "Upload Image exceeds size restrictions. Please try again.",
              type: "danger",
            })
          );
          return;
        }

        Array.from(files).forEach((file) => {
          formData.append("images", file);
        });

        const fileDimensions = await Promise.all(
          Array.from(files).map((file) => {
            return new Promise<{ file: File; width: number; height: number }>((resolve, reject) => {
              const img = new Image();
              img.onload = () => {
                resolve({ file, width: img.width, height: img.height });
              };
              img.onerror = reject;
              img.src = URL.createObjectURL(file);
            });
          })
        );

        // const responses = (
        //   await Promise.all(
        //     fileDimensions.map(async ({ file, width, height }) => {
        //       try {
        //         const { data } = await FileService.uploadContentImage({ file });
        //         return { filePath: data?.data?.filePath, width, height };
        //       } catch (err) {
        //         console.error("Upload failed", file.name, err);
        //         return null;
        //       }
        //     })
        //   )
        // ).filter((res): res is NonNullable<typeof res> => res !== null);
        const responses = [];
        for (const file of fileDimensions) {
          try {
            const { data } = await FileService.uploadContentImage({
              file: file.file,
              server: AiWebtoonContentImageServerType.AI_SERVER,
            });
            responses.push({
              url: data?.data?.publicUrl,
              width: file.width,
              height: file.height,
            });
          } catch (err) {
            console.error("Upload failed", file.file.name, err);
          }
        }
        const urlsSave: IReqUploadImageBackground[] = responses;

        const uploadResponse = await AIChapterService3.uploadImageBackground(Number(sceneId), {
          images: urlsSave,
        });

        // Update the item with the new image URLs
        onChange(index, {
          ...item,
          images: urlsSave.map((item) => ({
            image: `${item.url}`,
            width: 688,
            height: 720,
            imageSizeType: "default",
            description: "",
            prompt: "",
          })),
          isDaft: true,
        });
        if (uploadResponse) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Upload Success",
              description: "Upload Success",
              type: "success",
            })
          );
          await fetchListFrame();
        }
      } catch (error) {
        console.error("Error uploading images:", error);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Error",
            description: "Failed to upload images.",
            type: "danger",
          })
        );
      }
    };

    const handleGenerateBackground = async (index: number, item: SceneFrame3) => {
      try {
        const response = await AIChapterService3.generateImageBackground(Number(sceneId));
        if (response) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Background generated successfully",
              description: "",
              type: "success",
            })
          );
          await fetchListFrame();
        }
      } catch (error) {
        console.error("Error generating background:", error);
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
              description: "Failed to add scene",
              type: "danger",
            })
          );
        }
      }
    };

    const handleDeleteImage = useCallback(
      async (imageIndex: number) => {
        try {
          // Call API to delete image background
          const response = await AIChapterService3.deleteImageBackground(Number(sceneId), {
            index: imageIndex,
          });

          if (response) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Success",
                description: "Image deleted successfully",
                type: "success",
              })
            );
            await fetchListFrame();
          }
        } catch (error) {
          console.error("Error deleting image:", error);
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
                description: "Failed to add scene",
                type: "danger",
              })
            );
          }
        }
      },
      [dispatch, fetchListFrame, sceneId]
    );

    const handleOpenConfirmApply = useCallback(
      (imageIndex: number) => {
        dispatch(
          modalSliceActions.addToQueue({
            type: "popup/confirm",
            content: "Do you want to delete this Background Image?",
            onActionHandler: () => handleDeleteImage(imageIndex),
            confirmText: "Confirm",
            cancelText: "Cancel",
            customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
          })
        );
      },
      [dispatch, handleDeleteImage]
    );

    const handleImageClick = (index: number) => {
      setCurrentImageIndex(index);
      setIsModalOpen(true);
    };

    useEffect(() => {
      if (isCollapseOpen) {
        // Trigger resize when listFrame changes
        if (descriptionRef.current) {
          resizeTextareaByContent(descriptionRef.current);
        }
        if (promptRef.current) {
          resizeTextareaByContent(promptRef.current);
        }
        characterDescRefs.current.forEach((ref) => {
          if (ref) {
            resizeTextareaByContent(ref);
          }
        });
      }
    }, [listFrame, isCollapseOpen]);

    useEffect(() => {
      setTempImageHeight(item.height?.toString() ?? "720");
      setTempImageWidth(item.width?.toString() ?? "688");
      setDraftImageHeight(undefined); // Reset draft when API data changes
    }, [item.height, item.width]);

    const settings = {
      className: "slider variable-width",
      dots: false,
      infinite: false,
      centerMode: false,
      speed: 500,
      slidesToShow: 3,
      slidesToScroll: 1,
      variableWidth: true,
      nextArrow: <NextArrow disabled={currentSlide === item.images?.length - 3} />,
      prevArrow: <PrevArrow disabled={currentSlide === 0} />,
      beforeChange: (current: number, next: number) => setCurrentSlide(next),
    };

    const isDisabledSaveSenceInfo = useMemo(() => {
      return (
        isGenerating ||
        hasAction ||
        !numberOfImages ||
        isEmpty(item.description || "") ||
        isEmpty(item.prompt || "") ||
        !tempImageHeight ||
        !tempImageWidth
      );
    }, [
      isGenerating,
      hasAction,
      numberOfImages,
      item.description,
      item.prompt,
      tempImageHeight,
      tempImageWidth,
    ]);

    return (
      <>
        <div
          className="w-full mb-[20px]"
          style={{ gridTemplateColumns: `${SceneConstant.originalWidth}px 1fr` }}
        // {...props}
        // ref={ref}
        >
          <div className="flex flex-col gap-1 w-full">
            {/* {item.warning && <p className="font-bold text-[#FF0000]">{item.warning}</p>} */}
            <div className="">
              <div className="text-[#171717] font-bold text-md ">Scene Description</div>
              <textarea
                rows={3}
                ref={descriptionRef}
                value={item.description ?? ""}
                placeholder="Write scene description"
                className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                onChange={(e) => {
                  onChange(index, {
                    ...item,
                    description: e.target.value,
                    isDaft: true,
                  });
                  if (descriptionRef.current) {
                    resizeTextareaByContent(descriptionRef.current);
                  }
                }}
              />
              <div className="text-[#171717] font-bold text-md">Background prompt</div>

              <textarea
                rows={3}
                ref={promptRef}
                value={item.prompt ?? ""}
                placeholder="Write background prompt"
                className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden"
                onChange={(e) => {
                  onChange(index, {
                    ...item,
                    prompt: e.target.value,
                    isDaft: true,
                  });
                  if (promptRef.current) {
                    resizeTextareaByContent(promptRef.current);
                  }
                }}
              />

              <div className="flex items-center gap-[10px]">
                <div className="text-[#171717] font-bold text-md whitespace-nowrap">
                  Number of images:
                </div>
                <input
                  type="text"
                  value={numberOfImages}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, ""); // Remove non-numeric characters

                    if (value === "") {
                      setNumberOfImages("");
                      onChange(index, {
                        ...item,
                        numberOfImages: "",
                        isDaft: true,
                      });
                      return;
                    }

                    const newNumber = parseInt(value, 10);
                    if (!isNaN(newNumber) && newNumber >= 1) {
                      setNumberOfImages(newNumber);
                      onChange(index, {
                        ...item,
                        numberOfImages: newNumber,
                        isDaft: true,
                      });
                    }
                  }}
                  className="input-md input-border w-[80px] !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
                />
              </div>

              <div className="flex items-center gap-[10px] mt-3">
                <div className="text-[#171717] font-bold text-md">Image size:</div>
                <div className="flex items-center gap-3">
                  <SelectBox
                    customClassName="text-[14px] !w-[150px] !border-[1px]"
                    options={IMAGE_SIZE_OPTIONS.map((opt) => ({
                      label: opt.label,
                      value: opt.value,
                    }))}
                    defaultValue={imageSizeType}
                    onChange={(value) => handleSizeTypeChange(value as ImageSizeType)}
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-[#171717]">W:</span>
                    <input
                      type="text"
                      value={tempImageWidth}
                      disabled={imageSizeType === EAIFrameImageSizeType.DEFAULT}
                      onChange={handleWidthChange}
                      onBlur={handleWidthBlur}
                      className={classNames(
                        "input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90",
                        {
                          "bg-gray-100": imageSizeType === EAIFrameImageSizeType.DEFAULT,
                        }
                      )}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#171717]">H:</span>
                    <input
                      type="text"
                      value={tempImageHeight}
                      disabled={imageSizeType === EAIFrameImageSizeType.DEFAULT}
                      onChange={handleHeightChange}
                      onBlur={handleHeightBlur}
                      className={classNames(
                        "input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90",
                        {
                          "bg-gray-100": imageSizeType === EAIFrameImageSizeType.DEFAULT,
                        }
                      )}
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 justify-end mt-[10px]">
                <div>
                  <Button
                    className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md"
                    onClick={() => document.getElementById(`file-input-${index}`)?.click()}
                  >
                    Upload
                  </Button>
                  <input
                    id={`file-input-${index}`}
                    type="file"
                    multiple
                    accept=".jpg, .png"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />
                </div>
                <Button
                  className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md "
                  disabled={isDisabledSaveSenceInfo}
                  onClick={async () => {
                    const heightToUse =
                      imageSizeType === EAIFrameImageSizeType.DEFAULT
                        ? 720
                        : roundToNearestEightAndValidate(
                          parseInt(tempImageHeight, 10),
                          Infinity,
                          200
                        );
                    const widthToUse =
                      imageSizeType === EAIFrameImageSizeType.DEFAULT
                        ? 688
                        : roundToNearestEightAndValidate(parseInt(tempImageWidth, 10), 688, 8);
                    const updatedItem = {
                      ...item,
                      width: widthToUse,
                      height: heightToUse,
                      isDaft: false,
                    };

                    await onSave(index, updatedItem);
                    onChange(index, updatedItem);
                  }}
                >
                  Save
                </Button>

                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] btn-md"
                  disabled={
                    isGenerating ||
                    isRegGenerating ||
                    !item.description ||
                    !item.prompt ||
                    item.isDaft
                  }
                  onClick={async () => {
                    await handleGenerateBackground(index, {
                      ...item,
                      isDaft: false,
                    });
                  }}
                >
                  {isGenerating ? "Generating..." : "Generate BG"}
                </Button>

                <Button
                  className="btn btn-primary px-3 py-[10px]  w-[100px] rounded-lg max-h-[40px] btn-md"
                  onClick={() => onSaveForDelete(index, item)}
                  disabled={isGenerating || hasAction}
                >
                  Delete
                </Button>
              </div>
              <div className="text-[#171717] font-bold my-2">Background image</div>
              {/* Background image */}
              {item?.images?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {item?.images?.map((item, index) => {
                    return (
                      <div
                        key={index}
                        className="text-center cursor-pointer group relative w-[375px] h-auto"
                      >
                        <div className="flex flex-col items-center gap-1 mx-1 ">
                          <img
                            src={item.image || item.url}
                            alt=""
                            onClick={() => handleImageClick(index)}
                          />
                        </div>
                        <div className="flex flex-row gap-1 absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div
                            className="rounded-full p-1 bg-white"
                            onClick={() => handleOpenConfirmApply(index)}
                          >
                            <DeleteOutlineIcon />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        <BackgroundSliderModal
          images={item.images}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          startIndex={currentImageIndex}
        />
      </>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.index === nextProps.index &&
      prevProps.item === nextProps.item &&
      prevProps.sceneId === nextProps.sceneId &&
      prevProps.listFrame === nextProps.listFrame
    );
  }
);

SceneFrameAll.displayName = "SceneFrameAll";

export default SceneFrameAll;
