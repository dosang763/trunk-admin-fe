import { Control, Controller, FieldValues, Path, PathValue, useFormContext } from "react-hook-form";
import { useCallback, useEffect, useState } from "react";
import OpenFolderIcon from "@/app/components/icons/OpenFolderIcon";
import { UploadInput } from "@/app/components/bases/UploadInput";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import { Button } from "@/app/components/bases/Button";
import classNames from "classnames";
import { FileService } from "@/app/API/FileService";
import { baseURL } from "@/app/constants/env";
import { AxiosError } from "axios";

interface ImageFieldProps<TFieldValues extends FieldValues = FieldValues> {
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  minWidth?: number;
  minHeight?: number;
  initImage?: string;
  onProgressUploading?: (isState: boolean) => void;
}

const ImageField = <TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  initImage = "",
  minWidth = 300,
  minHeight = 300,
  onProgressUploading,
}: ImageFieldProps<TFieldValues>) => {
  const { setError, clearErrors, setValue } = useFormContext<TFieldValues>();
  const [isUploadingImage, setUploadingImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  const validateImageSize = (file: File): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.src = url;

      img.onload = () => {
        // const isValid = img.width >= minWidth && img.height >= minHeight;
        // URL.revokeObjectURL(url);
        // isValid
        //   ? resolve(true)
        //   : reject({ message: `The image must be at least ${minWidth}x${minHeight} pixels` });
        resolve(true);
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject({ message: "Failed to load image" });
      };
    });
  };

  const uploadImage = async (file: File) => {
    try {
      onProgressUploading?.(true);
      await validateImageSize(file);
      setUploadingImage(true);
      const res = await FileService.uploadImage({
        file,
        folder: "common",
      });
      const imageData = `${baseURL}/${res.data}`;
      setImageUrl(imageData);
      clearErrors(name);
      return imageData;
    } catch (error) {
      const errorData = (error as AxiosError).message;
      setError(name, { message: errorData });
    } finally {
      setUploadingImage(false);
      onProgressUploading?.(false);
    }
  };

  const handleDeleteImage = useCallback(() => {
    setImageUrl("");
    setValue(name, "" as PathValue<TFieldValues, Path<TFieldValues>>);
  }, []);

  useEffect(() => {
    setImageUrl(initImage);
  }, [initImage]);

  return (
    <Controller
      key={name}
      name={name}
      control={control}
      rules={{ required: "The field is required" }}
      render={({ field: { onChange, value: _, ...rest }, fieldState: { error } }) => {
        return (
          <>
            <div className="flex items-center gap-2">
              {imageUrl && (
                <div
                  key={name}
                  id={name}
                  className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${imageUrl})` }}
                ></div>
              )}
              <div className={classNames("w-[20px] h-[20px]")}>
                <label htmlFor={name}>
                  <OpenFolderIcon
                    className={classNames("fill-[#171717]", {
                      "!cursor-not-allowed": isUploadingImage,
                    })}
                  />
                </label>
                <UploadInput
                  {...rest}
                  key={name}
                  onChange={async (event: React.ChangeEvent<HTMLInputElement>) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    const url = await uploadImage(file);
                    if (url) onChange(url);
                  }}
                  disabled={isUploadingImage}
                  className="hidden"
                  id={name}
                />
              </div>
              <label>Choose file</label>
              {isUploadingImage && (
                <div className="flex justify-center items-center h-full">
                  <div className="w-[20px] h-[20px] animate-spin ">
                    <LoadingIcon className="w-full h-full" />
                  </div>
                </div>
              )}
              {imageUrl && (
                <Button
                  type="button"
                  className="btn btn-md btn-primary"
                  onClick={() => handleDeleteImage()}
                >
                  Delete
                </Button>
              )}
            </div>
            {error && <p className="text-red-400">{error.message}</p>}
          </>
        );
      }}
    />
  );
};

export default ImageField;
