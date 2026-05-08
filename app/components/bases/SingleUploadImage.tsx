import { TFilePitch } from "@/app/features/customerService/question-answer/components/QuestionAndAnswerDetail";
import { useCallback, useEffect, useState } from "react";
import { FileService } from "../../API/FileService";
import CloseIcon from "../icons/CloseIcon";

type IProps = {
  listFile: TFilePitch[];
  defaultListFile: string[];
  isLoading?: boolean;
  onUpload?: (response: TFilePitch[]) => void;
  url?: string | null;
  onDelete?: (file: TFilePitch) => void;
  updateLoading?: (loading: boolean) => void;
};

function SingleUploadImage({
  listFile,
  onUpload,
  url,
  onDelete,
  isLoading,
  updateLoading,
}: IProps) {
  const [currentLengthOfFile, setCurrentLengthOfFile] = useState(0);
  const handleUploadFile = useCallback(async () => {
    if (listFile.length > 0 && listFile.length !== currentLengthOfFile) {
      const listFileNotUploaded = listFile.filter((ele) => !ele.url && ele.file) as (Omit<
        TFilePitch,
        "file"
      > & {
        file: File;
      })[];
      if (listFileNotUploaded.length === 0) return;

      updateLoading?.(true);
      setCurrentLengthOfFile(listFileNotUploaded.length);
      const responses = (
        await Promise.all(
          listFileNotUploaded.map(async (file) => {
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
        const cloneArr = responses.map((ele, index: number) => {
          return {
            url: ele ? ele : listFileNotUploaded[index].file?.name || "",
            file: listFileNotUploaded[index].file,
            name: listFileNotUploaded[index].file?.name,
          };
        });
        onUpload?.([...cloneArr]);
      }
    }
  }, [listFile, currentLengthOfFile, onUpload, updateLoading]);

  const handleDeleteFile = useCallback(
    (file: TFilePitch) => {
      onDelete?.(file);
    },
    [onDelete]
  );

  useEffect(() => {
    handleUploadFile();
  }, [listFile]);
  return (
    <div className="flex flex-wrap items-center flex-col lg:flex-row gap-[5px] pt-[8px]">
      {listFile.map((file: TFilePitch, index: number) => (
        <div key={index}>
          {isLoading && typeof file !== "string" && !file.url ? (
            <div className="bg-[#000000]/[10%] py-[2px] px-[10px] dark:bg-[#ffffff]/[10%] rounded-[5px] flex flex-col justify-center items-center h-full mt-10 lg:mt-0">
              <div className="w-[15px] h-[15px] animate-spin rounded-full border-4 border-white border-t-4 border-t-red-500"></div>
            </div>
          ) : (
            <div className="w-[50px] h-[50px] relative" onClick={(e) => e.stopPropagation()}>
              <div
                style={{
                  backgroundImage: `url(${typeof file !== "string" ? file.url : (file as string)})`,
                }}
                className="w-[50px] h-[50px] bg-cover bg-center bg-no-repeat"
              />
              <div
                onClick={() => handleDeleteFile(file as TFilePitch)}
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
