import React, { useState, useEffect } from "react";
import OpenFolderIcon from "@/app/components/icons/OpenFolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import { UploadInput } from "@/app/components/bases/UploadInput";
import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import cn from "classnames";
import { ImageItem } from "../hooks/useLetteringUploadPage";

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
}) => {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  // Reset loaded/failed states when images change
  useEffect(() => {
    setLoadedImages(new Set());
    setFailedImages(new Set());
  }, [images]);

  const handleImageLoad = (url: string) => {
    setLoadedImages((prev) => new Set(prev).add(url));
    setFailedImages((prev) => {
      const newSet = new Set(prev);
      newSet.delete(url);
      return newSet;
    });
  };

  const handleImageError = (url: string) => {
    setFailedImages((prev) => new Set(prev).add(url));
    setLoadedImages((prev) => {
      const newSet = new Set(prev);
      newSet.delete(url);
      return newSet;
    });
  };

  return (
    <div className="flex items-center gap-2">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {images.map((image, index) => {
            const isLoaded = loadedImages.has(image.thumbnailUrl);
            const isFailed = failedImages.has(image.thumbnailUrl);

            return (
              <div key={`${image.thumbnailUrl}-${index}`} className="relative">
                <div className="w-[74px] h-[74px] bg-gray-100 relative border border-gray-300">
                  {!isFailed ? (
                    <img
                      src={image.thumbnailUrl}
                      alt=""
                      onLoad={() => handleImageLoad(image.thumbnailUrl)}
                      onError={() => handleImageError(image.thumbnailUrl)}
                      style={{
                        objectFit: "cover",
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        display: isLoaded ? "block" : "none",
                      }}
                    />
                  ) : null}

                  {!isLoaded && !isFailed && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-[20px] h-[20px] animate-spin">
                        <LoadingIcon />
                      </div>
                    </div>
                  )}

                  {isFailed && (
                    <div className="absolute inset-0 flex items-center justify-center bg-red-50">
                      <span className="text-xs text-red-500">Load failed</span>
                    </div>
                  )}

                  <Input
                    type="checkbox"
                    value={image.thumbnailUrl}
                    checked={selected.includes(image.thumbnailUrl)}
                    onChange={() => onSelect(image.thumbnailUrl)}
                    className="w-5 h-5 cursor-pointer absolute top-[-10px] left-[-10px] z-10"
                  />
                </div>
                <div
                  className="text-center w-[74px] overflow-hidden text-ellipsis whitespace-nowrap text-xs mt-1"
                  title={image.name}
                >
                  {image.name}
                </div>
              </div>
            );
          })}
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
};
