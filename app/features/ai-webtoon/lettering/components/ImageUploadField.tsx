import React from "react";
import OpenFolderIcon from "@/app/components/icons/OpenFolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import { UploadInput } from "@/app/components/bases/UploadInput";
import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import cn from "classnames";
import { ImageItem } from "../hooks/useLetteringUploadPage";
// import ImageNext from "next/image";

interface Props {
  images: ImageItem[];
  selected: string[];
  onSelect: (value: string) => void;
  onDelete: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading: boolean;
  error?: string;
}

export const ImageUploadField: React.FC<Props> = ({
  images,
  selected,
  onSelect,
  onDelete,
  onUpload,
  isUploading,
  error,
}) => (
  <div className="flex items-center gap-2">
    {images.length > 0 && (
      <div className="flex flex-wrap gap-4">
        {images.map((image, index) => (
          <div key={index}>
            <div className="w-[74px] h-[74px] bg-cover bg-center bg-no-repeat relative border-[1px] border-[#d3d0d0]">
              <img
                src={image.thumbnailUrl}
                alt=""
                style={{ objectFit: "cover", position: "absolute", top: 0, left: 0 }}
                className="w-full h-full"
              />

              {/* <ImageNext
                className="w-[74px] h-[74px] bg-cover bg-center bg-no-repeat relative border-[1px] border-[#d3d0d0]"
                src={image.thumbnailUrl}
                width={74}
                height={74}
                objectFit="cover"
              /> */}
              <Input
                type="checkbox"
                value={image.thumbnailUrl}
                checked={selected.includes(image.thumbnailUrl)}
                onChange={() => onSelect(image.thumbnailUrl)}
                className="w-5 h-5 cursor-pointer absolute top-[-10px] left-[-10px] z-10"
              />
            </div>
            <div
              className="text-center w-[74px] overflow-hidden text-ellipsis whitespace-nowrap"
              title={image.name}
            >
              {image.name}
            </div>
          </div>
        ))}
      </div>
    )}

    <div>
      <label htmlFor="Episode Images" className="flex items-center gap-2 cursor-pointer">
        <div className="w-[20px] h-[20px] flex-shrink-0">
          <OpenFolderIcon className={cn("fill-[#171717]", isUploading && "cursor-default")} />
        </div>
        <span className="flex-shrink-0">Choose file</span>
      </label>

      <UploadInput
        multiple
        disabled={isUploading}
        onChange={onUpload}
        className="hidden"
        id="Episode Images"
      />
    </div>

    {isUploading && (
      <div className="flex justify-center items-center h-full">
        <div className="w-[20px] h-[20px] animate-spin">
          <LoadingIcon />
        </div>
      </div>
    )}

    {images.length > 0 && (
      <Button
        type="button"
        className="btn btn-md btn-primary"
        onClick={onDelete}
        disabled={selected.length === 0}
      >
        Delete
      </Button>
    )}
    {error && <p className="text-red-400">{error}</p>}
  </div>
);
