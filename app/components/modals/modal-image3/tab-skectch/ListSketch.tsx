import { AIChapterService3 } from "@/app/API/AIChapterService3";
import { ISaveSketchImageRequest, SketchImage } from "@/app/API/AIChapterService3.type";
import { FileService } from "@/app/API/FileService";
import { Button } from "@/app/components/bases/Button";
import CheckedSumIcon from "@/app/components/icons/CheckedSumICon";
import DeleteOutlineIcon from "@/app/components/icons/DeleteOutlineIcon";
import FolderIcon from "@/app/components/icons/FolderIcon";
import { AiWebtoonContentImageServerType, EAiFrameImageSizeType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import axios from "axios";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import ImageNext from "next/image";

interface ListSketchProps {
  onClose: () => void;
  listSketchImage: SketchImage[];
  cutId: number;
  controlNetCannyIndex: number | null;
  fetchListFrame: () => Promise<void>;
  sketchModalType: EAiFrameImageSizeType.CONTROLNET_CANNY | EAiFrameImageSizeType.CONTROLNET_DEPTH;
  setWidthHeight?: (width: number, height: number) => void;
}
const ListSketch: React.FC<ListSketchProps> = ({
  onClose,
  listSketchImage,
  cutId,
  controlNetCannyIndex,
  fetchListFrame,
  sketchModalType,
  setWidthHeight,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(
    listSketchImage[controlNetCannyIndex ?? 0]?.image || null
  );

  const { idStory3 } = router.query;

  // Update selectedImage when controlNetCannyIndex changes
  useEffect(() => {
    if (controlNetCannyIndex !== null && listSketchImage[controlNetCannyIndex]) {
      setSelectedImage(listSketchImage[controlNetCannyIndex].image);
    } else {
      setSelectedImage(null); // No image selected
    }
  }, [controlNetCannyIndex, listSketchImage]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      return;
    }

    try {
      setIsLoading(true);
      const formData = new FormData();
      const invalidFiles: string[] = [];

      // Check each file's width and height
      await Promise.all(
        Array.from(files).map((file) => {
          return new Promise<void>((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              // Check if image dimensions are within allowed range
              if (img.width > 688 || img.width < 200 || img.height < 200 || img.width % 8 !== 0) {
                invalidFiles.push(file.name);
                resolve();
              } else {
                // Resize image if width or height is not divisible by 8
                if (img.width % 8 !== 0 || img.height % 8 !== 0) {
                  const canvas = document.createElement("canvas");
                  canvas.width = img.width;
                  canvas.height = img.height;
                  const ctx = canvas.getContext("2d");
                  if (ctx) {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob((blob) => {
                      if (blob) {
                        formData.append("images", blob, file.name);
                      }
                      resolve();
                    }, file.type);
                  } else {
                    resolve();
                  }
                } else {
                  formData.append("images", file);
                  resolve();
                }
              }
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

      // Create a new DataTransfer object
      const dataTransfer = new DataTransfer();

      // Add files to the DataTransfer object
      formData.getAll("images").forEach((entry) => {
        if (entry instanceof File) {
          dataTransfer.items.add(entry);
        }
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
      const responses = (
        await Promise.all(
          fileDimensions.map(async ({ file, width, height }) => {
            try {
              const { data } = await FileService.uploadContentImage({
                file,
                server: AiWebtoonContentImageServerType.AI_SERVER,
              });
              return { url: data.data.publicUrl, width, height };
            } catch (err) {
              console.error("Upload failed", file.name, err);
              return null;
            }
          })
        )
      ).filter((res): res is NonNullable<typeof res> => res !== null);

      const urlsSave: ISaveSketchImageRequest[] = responses.map(({ url, width, height }) => ({
        image: url,
        imageWidth: width,
        imageHeight: height,
      }));

      const responseSave = await AIChapterService3.saveSketchImage(cutId, {
        images: urlsSave,
        imageSizeType: sketchModalType,
      });
      if (responseSave) {
        await fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Upload Success",
            description: "Upload Success",
            type: "success",
          })
        );
      }
    } catch (error) {
      console.error("Error uploading images:", error);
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
      setIsLoading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleSelectSketchImage = async () => {
    if (selectedImage) {
      setIsLoading(true);
      try {
        const imageIndex = listSketchImage.findIndex((item) => item.image === selectedImage);
        if (imageIndex !== -1) {
          await AIChapterService3.selectSketchImage(cutId, {
            imageIndex,
            imageSizeType: sketchModalType,
          });
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Selection Success",
              description: `${
                sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
                  ? "Controlnet Canny"
                  : "Controlnet Depth"
              } image selected successfully`,
              type: "success",
            })
          );
          fetchListFrame();
          onClose();
          if (setWidthHeight) {
            setWidthHeight(
              listSketchImage[imageIndex].imageWidth,
              listSketchImage[imageIndex].imageHeight
            );
          }
        }
      } catch (error) {
        console.error("Error selecting sketch image:", error);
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
        setIsLoading(false);
      }
    }
  };
  const handleDeleteSketchImage = async (index: number) => {
    try {
      const res = await AIChapterService3.deleteSketchImage(cutId, {
        imageIndex: index,
        imageSizeType: sketchModalType,
      });
      if (res) {
        fetchListFrame();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description: `${
              sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY
                ? "Controlnet Canny"
                : "Controlnet Depth"
            } image deleted successfully`,
            type: "success",
          })
        );
      }
    } catch (error) {
      console.error("Error deleting sketch image:", error);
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

  return (
    <div className="flex flex-col gap-2">
      {listSketchImage.length === 0 && (
        <div className="flex flex-col justify-center items-center w-full mt-10 h-[200px]">
          <FolderIcon className="w-[129px]" />
          <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
        </div>
      )}
      <div className="grid grid-cols-4 gap-[10px]">
        {listSketchImage.map((item, index) => (
          <div key={item.image} className={"cursor-pointer  group relative"}>
            <div
              className={`relative border rounded-md overflow-hidden ${
                selectedImage === item.image ? "border-primary" : "border-[#171717/20]"
              }`}
            >
              <div className="relative" onClick={() => setSelectedImage(item.image)}>
                <ImageNext
                  src={item.image}
                  alt="sketch image"
                  className="object-cover select-none"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  width={item.imageWidth}
                  height={item.imageHeight}
                />
                {/* <div
                  className="bg-cover bg-center bg-no-repeat select-none w-full h-full absolute top-0 left-0 z-1"
                  style={{
                    backgroundImage: `url(${item.image})`,
                  }}
                ></div> */}
              </div>
            </div>
            <div className="mt-2 flex justify-center">
              {selectedImage === item.image ? <CheckedSumIcon /> : <div className="h-[26px]"></div>}
            </div>
            <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <div
                className="rounded-full p-1 bg-white"
                onClick={() => handleDeleteSketchImage(index)}
              >
                <DeleteOutlineIcon />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-row gap-[10px] justify-center mt-[10px]">
        <input
          type="file"
          accept="image/png, image/jpeg"
          onChange={handleFileChange}
          className="hidden"
          multiple
          id="upload-image-input"
          disabled={isLoading}
          ref={inputRef}
        />
        <Button
          className={`cursor-pointer btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] text-[14px] font-bold ${
            isLoading ? "opacity-50 cursor-not-allowed" : ""
          }`}
          onClick={() => inputRef.current?.click()}
          disabled={isLoading}
        >
          Upload Image
        </Button>

        <Button
          className="btn btn-primary btn-md w-[100px] mb-[10px]"
          onClick={handleSelectSketchImage}
          disabled={!selectedImage || listSketchImage.length === 0 || isLoading}
        >
          Done
        </Button>
        <Button className="btn btn-primary btn-md w-[100px] mb-[10px]" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default ListSketch;
