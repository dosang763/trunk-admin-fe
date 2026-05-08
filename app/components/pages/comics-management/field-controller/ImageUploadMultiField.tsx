import { FileService } from "@/app/API/FileService";
import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import { UploadInput } from "@/app/components/bases/UploadInput";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import OpenFolderIcon from "@/app/components/icons/OpenFolderIcon";
import { convertImageUrl } from "@/app/utils/image";
import { naturalSort } from "@/app/utils/utils";
import { AxiosError } from "axios";
import classNames from "classnames";
import { useEffect, useState } from "react";
import { Control, Controller, FieldValues, Path, PathValue, useFormContext } from "react-hook-form";

interface ImageUploadMultiFieldProps<TFieldValues extends FieldValues = FieldValues> {
  name: Path<TFieldValues>;
  control: Control<TFieldValues>;
  minWidth?: number;
  minHeight?: number;
  initImages?: string[];
  deleteList?: string[];
  setDeleteList?: React.Dispatch<React.SetStateAction<string[]>>;
  onProgressUploading?: (isState: boolean) => void;
  onUploadComplete?: (images: string[]) => void;
}

const ImageUploadMultiField = <TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  initImages,
  minWidth = 300,
  minHeight = 300,
  deleteList,
  setDeleteList,
  onProgressUploading,
  onUploadComplete,
}: ImageUploadMultiFieldProps<TFieldValues>) => {
  const { setError, clearErrors, setValue } = useFormContext<TFieldValues>();
  const [isUploadingImage, setUploadingImage] = useState<boolean>(false);
  const [episodeImages, setEpisodeImages] = useState<string[]>([]);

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

  // const uploadImages = async (files: FileList) => {
  //   try {
  //     onProgressUploading?.(true);
  //     setUploadingImage(true);
  //     const results = await Promise.allSettled(Array.from(files).map(uploadSingleImage));
  //     const urls = results
  //       .filter((res): res is PromiseFulfilledResult<string> => res.status === "fulfilled")
  //       .map((res) => res.value);
  //     setEpisodeImages((prev) => [...prev, ...urls]);
  //     clearErrors(name);
  //     onUploadComplete?.([...episodeImages, ...urls]);
  //     const errors = results
  //       .filter((res): res is PromiseRejectedResult => res.status === "rejected")
  //       .map((res) => res.reason);
  //     if (errors.length > 0) {
  //       setError(name, { message: "Some photos failed to upload." });
  //       console.error("Upload errors:", errors);
  //     }
  //     return urls;
  //   } catch (error) {
  //     const errorData = (error as AxiosError).message;
  //     setError(name, { message: errorData });
  //   } finally {
  //     setUploadingImage(false);
  //     onProgressUploading?.(false);
  //   }
  // };
  const uploadImages = async (files: FileList) => {
    try {
      onProgressUploading?.(true);
      setUploadingImage(true);
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadSingleImage(file);
        // const data = { path: url, order: episodeImages.length + 1 };
        uploadedUrls.push(url);
        // setEpisodeImages((prev) => [...prev, url]);
        // onUploadComplete?.(url);
      }
      clearErrors(name);

      const newImages = [...episodeImages, ...uploadedUrls];
      onUploadComplete?.(newImages);
      setEpisodeImages((prev) => [...prev, ...uploadedUrls]);
      setValue(name, newImages as PathValue<TFieldValues, Path<TFieldValues>>);
      return uploadedUrls;
    } catch (error) {
      const errorData = (error as AxiosError).message;
      setError(name, { message: errorData });
      // onUploadComplete?.([...episodeImages]);
    } finally {
      setUploadingImage(false);
      onProgressUploading?.(false);
    }
  };

  const uploadSingleImage = async (file: File): Promise<string> => {
    await validateImageSize(file);
    const res = await FileService.uploadContentImage({
      file,
    });
    return res.data.data.publicUrl;
  };

  const handleDeleteEpisodeImages = (value: string[]) => {
    const newImages = episodeImages.filter((item) => !value.includes(item));
    setValue(name, newImages as PathValue<TFieldValues, Path<TFieldValues>>);
    setEpisodeImages(newImages);
    onUploadComplete?.(newImages);
  };

  useEffect(() => {
    if (!initImages || initImages.length === 0) return;
    setEpisodeImages(initImages);
  }, [initImages]);

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        required: "The field is required",
      }}
      render={({ field: { onChange, value, ...rest }, fieldState: { error } }) => (
        <>
          <div className="flex items-center gap-2 flex-wrap justify-between">
            {episodeImages.length > 0 && (
              <div className="flex flex-row gap-4 flex-wrap">
                {naturalSort(episodeImages).map((image, index) => (
                  <div key={`${image}${index}`} className="relative">
                    {/* <ImageNext
                      className="w-[74px] h-[74px] bg-cover bg-center bg-no-repeat relative border-[1px] border-[#d3d0d0]"
                      src={convertImageUrl(image)}
                      onClick={() => {
                        if (deleteList && deleteList.length > 0 && deleteList.includes(image)) {
                          setDeleteList?.(deleteList.filter((item) => item !== image));
                          // onChange(value.filter((item: string) => item !== image));
                        } else {
                          setDeleteList?.([...(deleteList || []), image]);
                          // onChange([...value, image]);
                        }
                      }}
                      width={74}
                      height={74}
                      objectFit="cover"
                    ></ImageNext> */}
                    <div
                      onClick={() => {
                        if (deleteList && deleteList.length > 0 && deleteList.includes(image)) {
                          setDeleteList?.(deleteList.filter((item) => item !== image));
                          // onChange(value.filter((item: string) => item !== image));
                        } else {
                          setDeleteList?.([...(deleteList || []), image]);
                          // onChange([...value, image]);
                        }
                      }}
                      className="w-[74px] h-[74px] bg-cover bg-center bg-no-repeat relative border-[1px] border-[#d3d0d0]"
                      style={{ backgroundImage: `url(${convertImageUrl(image)})` }}
                    ></div>
                    <Input
                      type="checkbox"
                      {...rest}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setDeleteList?.([...(deleteList || []), image]);
                        } else {
                          setDeleteList?.((deleteList || []).filter((item) => item !== image));
                        }
                      }}
                      value={image}
                      checked={deleteList?.includes(image)}
                      className="w-5 h-5 cursor-pointer absolute top-[-10px] left-[-10px] z-10"
                    />
                    <div className="text-center">{index + 1}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-[20px] h-[20px] flex-shrink-0">
                <label htmlFor="Episode Images">
                  <OpenFolderIcon
                    className={classNames("fill-[#171717]", isUploadingImage && "cursor-default")}
                  />
                </label>
                <UploadInput
                  multiple
                  disabled={isUploadingImage}
                  onChange={async (event: React.ChangeEvent<HTMLInputElement>) => {
                    const files = event.target.files;
                    if (!files) return;
                    await uploadImages(files);
                    event.target.value = "";
                  }}
                  className="hidden cursor-default"
                  id="Episode Images"
                />
              </div>
              <label className="flex-shrink-0">Choose file</label>
              {isUploadingImage && (
                <div className="flex justify-center items-center h-full">
                  <div className="w-[20px] h-[20px] animate-spin ">
                    <LoadingIcon className="w-full h-full" />
                  </div>
                </div>
              )}
              {episodeImages.length > 0 && (
                <Button
                  type="button"
                  className="btn btn-md btn-primary"
                  onClick={() => handleDeleteEpisodeImages(deleteList || [])}
                  disabled={episodeImages.length <= 0}
                >
                  Delete
                </Button>
              )}
            </div>
          </div>
          {error && <p className="text-red-400">{error.message}</p>}
        </>
      )}
    />
  );
};

export default ImageUploadMultiField;
