import { AIChapterService3 } from "@/app/API/AIChapterService3";
import { IResGenerateSketchImage, SketchImage } from "@/app/API/AIChapterService3.type";
import { FileService } from "@/app/API/FileService";
import { Button } from "@/app/components/bases/Button";
import { AiWebtoonContentImageServerType, EAiFrameImageSizeType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import axios from "axios";
import React, { useState } from "react";
import ModalSelectSketch from "./ModalSelectSketch";

interface NewSketchProps {
  onClose: () => void;
  cutId: number;
  listSketchImage: SketchImage[];
  sketchModalType: EAiFrameImageSizeType.CONTROLNET_CANNY | EAiFrameImageSizeType.CONTROLNET_DEPTH;
  setWidthHeight?: (width: string, height: string) => void;
}

const NewSketch: React.FC<NewSketchProps> = ({
  onClose,
  cutId,
  listSketchImage,
  sketchModalType,
}) => {
  const dispatch = useAppDispatch();

  const [isLoading, setIsLoading] = useState(false);

  const [linkUploadUrl, setLinkUploadUrl] = useState<string>("");
  const [imageDimensions, setImageDimensions] = useState<{ height: number; width: number }>({
    height: 0,
    width: 0,
  });
  const [sketchImageData, setSketchImageData] = useState<IResGenerateSketchImage | null>(null);
  const [isModalOpenSelectImage, setIsModalOpenSelectImage] = useState(false);
  const [selectedSketchImage, setSelectedSketchImage] = useState<SketchImage | null>(null);

  const handleUploadImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    if (files[0]) {
      const img = new window.Image();
      img.onload = async function () {
        let height = img.height;
        let width = img.width;

        // Adjust dimensions to be divisible by 8
        height = Math.floor(height / 16) * 16;
        width = Math.floor(width / 16) * 16;

        // Create a canvas to resize the image
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
        }

        // Add dimension validation
        if (width > 688 || height < 200 || width < 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Upload Image exceeds size restrictions. Please try again.",
              type: "danger",
            })
          );
          return;
        }

        // Convert canvas to a blob
        canvas.toBlob(async (blob) => {
          if (blob) {
            const resizedFile = new File([blob], files[0].name, {
              type: files[0].type,
            });
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(resizedFile);

            try {
              const resUpload = await FileService.uploadContentImage({
                file: dataTransfer.files[0],
                server: AiWebtoonContentImageServerType.AI_SERVER,
              });

              const linkUploadUrl = resUpload.data.data.publicUrl;
              setLinkUploadUrl(linkUploadUrl);
              setImageDimensions({ height, width });
            } catch (error) {
              console.error("Error uploading image:", error);
              dispatch(
                toastMessageActions.addToastMessage({
                  title: "Error",
                  description: "Upload failed",
                  type: "danger",
                })
              );
            }
          }
        }, files[0].type);
      };
      img.src = URL.createObjectURL(files[0]);
    }
  };
  const handleGenerateSketchImage = async () => {
    setIsLoading(true);
    try {
      setIsLoading(true);
      setSketchImageData(null);
      const imageUrl = linkUploadUrl || selectedSketchImage?.image || "";
      const response = await AIChapterService3.sketchImage(imageUrl);
      console.log(response);
      if (response) {
        setSketchImageData(response.data.data);
      }
    } catch (error) {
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
            description: "Error delete chapter",
            type: "danger",
          })
        );
      }
    } finally {
      setIsLoading(false);
    }
  };
  const handleSave = async () => {
    const { height, width } = imageDimensions;
    try {
      const response = await AIChapterService3.saveSketchImage(cutId, {
        images: [
          {
            image: linkUploadUrl || selectedSketchImage?.image || "",
            imageHeight: height,
            imageWidth: width,
          },
          {
            image: sketchImageData?.sketch_url || "",
            imageHeight: sketchImageData?.imageHeight || 0,
            imageWidth: sketchImageData?.imageWidth || 0,
          },
        ],
        imageSizeType: sketchModalType,
      });
      if (response) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description: "Controlnet Canny image saved successfully",
            type: "success",
          })
        );
      }
    } catch (error) {
      console.error("Error saving Controlnet Canny image:", error);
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
    }
  };
  const handleOpenModal = () => {
    setIsModalOpenSelectImage(true);
  };
  const handleCloseModal = () => {
    setIsModalOpenSelectImage(false);
  };
  const handleSelectImage = (image: SketchImage) => {
    setSelectedSketchImage(image);
    setLinkUploadUrl(image.image);
  };

  return (
    <div>
      <p className="text-[20px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        1. Upload
      </p>
      <div className="border rounded-lg p-[10px]">
        <div className="flex flex-row gap-[10px]">
          <input
            type="file"
            accept="image/png, image/jpeg"
            onChange={handleUploadImage}
            className="hidden"
            id="upload-image-input"
          />
          <label
            htmlFor="upload-image-input"
            className="cursor-pointer btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] text-[14px] font-bold"
          >
            Upload Image
          </label>
          <Button className="btn btn-primary btn-md w-[100px] mb-[10px]" onClick={handleOpenModal}>
            Select Image
          </Button>
        </div>
        {linkUploadUrl && (
          <div>
            <img
              src={linkUploadUrl}
              alt=""
              className="w-[200px] h-[200px] border rounded-lg object-contain"
            />
            <Button
              className="btn btn-primary btn-md  mt-[10px]"
              onClick={handleGenerateSketchImage}
              disabled={isLoading}
            >
              Generate Controlnet Canny Image
            </Button>
          </div>
        )}
      </div>
      <p className="text-[20px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        2. Result
      </p>
      {sketchImageData?.sketch_url && (
        <div>
          <img src={sketchImageData?.sketch_url} alt="" className="border rounded-lg" />
        </div>
      )}

      <div className="flex flex-row gap-[10px] justify-center mt-[10px]">
        <Button
          className="btn btn-primary btn-md w-[100px] mb-[10px]"
          onClick={handleSave}
          disabled={isLoading || !sketchImageData?.sketch_url}
        >
          Save
        </Button>
        <Button className="btn btn-primary btn-md w-[100px] mb-[10px]" onClick={onClose}>
          Cancel
        </Button>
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

export default NewSketch;
