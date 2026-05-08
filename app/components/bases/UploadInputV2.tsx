import classNames from "classnames";
import React, { useCallback, useEffect } from "react";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { TFilePitch } from "../../features/customerService/question-answer/components/QuestionAndAnswerDetail";

interface IUploader {
  files: TFilePitch[];
  setFiles: (file: TFilePitch[]) => void;
  className?: string;
  isLoading?: boolean;
  defaultFiles: string[];
}

const UploadInput = ({ className, setFiles, files, defaultFiles, isLoading }: IUploader) => {
  const [error, setError] = useState<string>();
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!isDirty) return;
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/warning-upload-image",
        propsState: {
          setIsDirty,
        },
      })
    );
  }, [dispatch, isDirty]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (!isLoading) {
        const acceptedFilesArr = acceptedFiles.filter((file) => {
          const size = parseFloat((file.size / (1024 * 1024)).toFixed(2));
          if (size > 10) {
            setIsDirty && setIsDirty(true);
          }
          return size <= 10;
        });
        const acceptedFilesData: TFilePitch[] = acceptedFilesArr.map((file: File) => ({
          file,
          url: "",
        }));
        const listFilesAfterFilter = [...files, ...acceptedFilesData].filter(
          (_, index) => index < 10 - defaultFiles.length
        );
        setFiles(listFilesAfterFilter);
        setError(
          files.length + defaultFiles.length >= 10 || acceptedFilesData.length > 10
            ? "Your image could not be uploaded. Uploaded images are maxed"
            : ""
        );
      }
    },
    [files, setFiles, setIsDirty, defaultFiles, isLoading]
  );

  const { getInputProps, getRootProps, fileRejections } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
    },
  });

  useEffect(() => {
    if (fileRejections.length) {
      setIsDirty && setIsDirty(true);
    }
  }, [fileRejections, setIsDirty]);

  useEffect(() => {
    setError("");
  }, []);

  return (
    <>
      <>
        <div
          {...getRootProps({ maxfiles: 1 })}
          className={classNames(
            className,
            "w-full px-[16px] py-[12px] cursor-text",
            "border-[2px] border-[#000000]/[10%] dark:border-[#FFFFFF]/[20%]  rounded-[8px]",
            "dark:focus-within:border-white/70"
          )}
        >
          <input disabled={isLoading} {...getInputProps()} />
          <p className="font-normal text-[16px] dark:text-[#FFFFFF]/[30%] text-[#000000]/[30%]">
            Add file or drop files here
          </p>
        </div>
        {error && <div className="text-[#EE312F] text-left">{error}</div>}
      </>
    </>
  );
};

export default UploadInput;
