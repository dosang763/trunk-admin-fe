import { TFilePitch } from "@/app/features/customerService/question-answer/components/QuestionAndAnswerDetail";
import { useCallback, useEffect, useState } from "react";
import { FileService } from "../../API/FileService";
import CloseIcon from "../icons/CloseIcon";

type IProps = {
  listFile: TFilePitch[];
  defaultListFile: string[];
  isLoading?: boolean;
  onUpload?: (response: string[]) => void;
  url?: string | null;
  onDelete?: (url: string, indexImg: number) => void;
  updateLoading?: (loading: boolean) => void;
};

function SingleUploadImage({
  listFile,
  onUpload,
  url,
  onDelete,
  isLoading,
  defaultListFile,
  updateLoading,
}: IProps) {
  const [currentLengthOfFile, setCurrentLengthOfFile] = useState(0);
  const [currentFile, setCurrentFile] = useState<(TFilePitch | string)[]>([]);

  const handleUploadFile = useCallback(async () => {
    if (listFile.length > 0 && listFile.length !== currentLengthOfFile) {
      updateLoading && updateLoading(true);

      setCurrentLengthOfFile(listFile.length);
      const responses = (
        await Promise.all(
          listFile.map(async (file) => {
            try {
              const { data } = await FileService.uploadContentImage({ file: file.file });
              return data?.data?.publicUrl;
            } catch (err) {
              return null;
            }
          })
        )
      ).filter((res): res is NonNullable<typeof res> => res !== null);
      if (responses && responses.length > 0) {
        onUpload && onUpload([...responses]);
      }
    }
  }, [listFile, currentLengthOfFile, onUpload, updateLoading]);

  const handleDeleteFile = useCallback(
    (file: TFilePitch | string, index: number) => {
      if (onDelete) {
        const isNewFile = typeof file !== "string" && file.url;
        onDelete(isNewFile ? file.url : "", isNewFile ? -1 : index);
        setCurrentLengthOfFile(listFile.length - 1);
      }
    },
    [onDelete, listFile]
  );

  useEffect(() => {
    handleUploadFile();
  }, [listFile]);

  useEffect(() => {
    setCurrentFile([...defaultListFile, ...listFile]);
  }, [defaultListFile, listFile]);

  return (
    <div className="flex flex-wrap items-center flex-col lg:flex-row gap-[5px] pt-[8px]">
      {currentFile.map((file: TFilePitch | string, index: number) => (
        <div key={index}>
          {isLoading && typeof file !== "string" && !file.url ? (
            <div className="bg-[#000000]/[10%] py-[2px] px-[10px] dark:bg-[#ffffff]/[10%] rounded-[5px] flex flex-col justify-center items-center h-full mt-10 lg:mt-0">
              <div className="w-[15px] h-[15px] animate-spin rounded-full border-4 border-white border-t-4 border-t-red-500"></div>
            </div>
          ) : (
            <div className="w-[50px] h-[50px] relative" onClick={(e) => e.stopPropagation()}>
              <div
                style={{
                  backgroundImage: `url(${
                    typeof file !== "string" && file.url
                      ? `${process.env.NEXT_PUBLIC_IMAGE_SERVER?.replace("/common", "")}/${
                          file.url
                        }`
                      : (file as string)
                  })`,
                }}
                className="w-[50px] h-[50px] bg-cover bg-center bg-no-repeat"
              />
              <div
                onClick={() => handleDeleteFile(file, index)}
                className="cursor-pointer absolute z-[1] right-[2px] top-[2px]"
              >
                <CloseIcon className="w-[14px] h-[14px]" />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default SingleUploadImage;
