import { EAiImageType } from "@/app/API/AIChapterService3.type";
import React from "react";
import Image from "next/image";
import { Button } from "../bases/Button";
import DeleteOutlineIcon from "../icons/DeleteOutlineIcon";
import CheckImageIcon from "../icons/CheckImageIcon";
import CloseIcon from "../icons/CloseIcon";
import LoadingIcon from "../icons/LoadingIcon";
import classNames from "classnames";
import { Input } from "../bases/Input";
interface ImageItemProps {
  image: any;
  index: number;
  isSelected: boolean;
  currentIndex: number;
  isTooltipVisible: Record<number, boolean>;
  isTranslating: Record<number, boolean>;
  translatedTexts: Record<number, string>;
  rfTranslate: React.RefObject<HTMLDivElement>;
  setCurrentIndex: (index: number) => void;
  handleImageClick: () => void;
  handleDeleteImage: (index: number) => void;
  handleTooltipClick: (index: number, prompt: string) => void;
  setIsTooltipVisible: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;
  isDisabledDelete?: boolean;
  isLoading: boolean;
  isMultipleDelete: boolean;
  listCheckedDelete: number[];
  onCheckedDelete: (index: number) => void;
}

const ImageItem: React.FC<ImageItemProps> = ({
  image,
  index,
  isSelected,
  isTooltipVisible,
  isTranslating,
  translatedTexts,
  rfTranslate,
  setCurrentIndex,
  handleImageClick,
  handleDeleteImage,
  handleTooltipClick,
  setIsTooltipVisible,
  isDisabledDelete,
  isLoading,
  isMultipleDelete,
  listCheckedDelete,
  onCheckedDelete,
}) => {
  return (
    <div className="image-select relative" key={index}>
      <div
        className={`relative border rounded-md overflow-hidden ${isSelected ? "border-primary" : "border-[#171717/20]"
          }`}
      >
        {image.type === EAiImageType.GENERATE_IMAGE ? (
          <div className={classNames(
            "grid grid-cols-2 gap-2 p-2",
            isMultipleDelete ? "pl-8" : ""
          )} >
            <InfoRow label="CFG Scale" value={image.cfgScale} />
            <InfoRow label="Seed" value={image.seed} />
            <InfoRow label="Sampler" value={image.sampler} />
            <InfoRow label="Steps" value={image.steps} />
          </div>
        ) : (
          <div className="h-[72px]"></div>
        )}
        <div
          onClick={() => setCurrentIndex(index)}
          onDoubleClick={handleImageClick}
          className="border-none w-full relative flex"
        >
          {image.finishedImage || image.image ? (
            <Image
              src={image.finishedImage || image.image}
              alt="image"
              layout="intrinsic"
              width={image.imageWidth}
              height={image.imageHeight}
              unoptimized
              className="w-full h-auto object-contain"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center text-sm text-gray-500">
              No image
            </div>
          )}
        </div>
        {isMultipleDelete &&
          <>
            <Input
              type="checkbox"
              onClick={() => onCheckedDelete(index)}
              disabled={isDisabledDelete || isLoading}
              className="w-4 h-4 cursor-pointer absolute top-2 left-2 z-10"
            />
          </>
        }
        <Button
          className="absolute top-2 right-2 flex flex-row gap-1 bg-white rounded-full"
          onClick={() => handleDeleteImage(index)}
          disabled={isDisabledDelete || isLoading}
        >
          {isLoading}
          <DeleteOutlineIcon />
        </Button>
      </div>

      {isSelected ? (
        <div className="flex justify-center mb-[10px]">
          <CheckImageIcon />
        </div>
      ) : (
        <div className="h-[20px] mb-[10px]"></div>
      )}

      {image.type === EAiImageType.INPAINT_IMAGE && (
        <div>
          <div className="flex items-center gap-[6px] relative">
            <p>Prompt</p>
            <Button
              className="btn btn-primary px-3 py-[10px] rounded-lg btn-md"
              onClick={() => handleTooltipClick(index, image.prompt || "")}
              disabled={!image.prompt}
            >
              KO
            </Button>
            {isTooltipVisible[index] && (
              <div
                ref={rfTranslate}
                className="w-full p-2 min-h-[40px] z-10 absolute top-[40px] text-white bg-gray-600 shadow-lg rounded-md border border-gray-300 left-0"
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
                  <div className="absolute inset-0 flex justify-center items-center">
                    <div className="h-icon-sm flex justify-center items-center">
                      <LoadingIcon className="fill-icon-disabled animate-spin" />
                    </div>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{translatedTexts[index]}</div>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-[6px] mt-[10px] border rounded-md p-2">
            {image.prompt && <p>{image.prompt}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string; value: any }) => (
  <div className="flex flex-row gap-2">
    <label>{label}:</label>
    <p
      className="overflow-hidden text-ellipsis whitespace-nowrap max-w-full pr-5"
      title={value?.toString() || ""}
    >
      {value}
    </p>
  </div>
);

function areEqual(prev: ImageItemProps, next: ImageItemProps) {
  return (
    prev.image === next.image &&
    prev.isSelected === next.isSelected &&
    prev.isTooltipVisible[prev.index] === next.isTooltipVisible[prev.index] &&
    prev.isTranslating[prev.index] === next.isTranslating[prev.index] &&
    prev.translatedTexts[prev.index] === next.translatedTexts[prev.index] &&
    prev.isLoading === next.isLoading &&
    prev.isDisabledDelete === next.isDisabledDelete &&
    prev.isMultipleDelete === next.isMultipleDelete
  );
}

export default React.memo(ImageItem, areEqual);
