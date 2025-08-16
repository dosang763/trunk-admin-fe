import { AiImage3Service } from "@/app/API/AIGenImage3";
import { UploadFileFrom3 } from "@/app/API/AIGenImage3.type";
import axios from "axios";
import React, { useRef, useState } from "react";
import { FileService } from "../../API/FileService";
import { Material } from "../../API/StoryService.type";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import CloseIcon from "../icons/CloseIcon";
import IconGoogle from "../icons/IconGoogle";
import UpFileIcon from "../icons/UpFileIcon";

interface UploadFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (chapterNumber: number) => void;
  chapterId: number;
}

const UploadFileModal3: React.FC<UploadFileModalProps> = ({
  isOpen,
  onClose,
  onSave,
  chapterId,
}) => {
  const dispatch = useAppDispatch();

  const [chapterNumber, setChapterNumber] = useState<string | number>("");
  const [googleDocUrl, setGoogleDocUrl] = useState<string>("");
  const chapterRef = useRef<HTMLTextAreaElement>(null);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [filesUpload, setFilesUpload] = useState<FileList>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
    setChapterNumber("");
    setFileNames([]);
    setGoogleDocUrl("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setChapterNumber(value);
    }
  };

  const handleGoogleDocUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGoogleDocUrl(e.target.value);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;

    if (files) {
      const newFileNamesArray: string[] = [];
      const dataTransfer = new DataTransfer();

      Array.from(files).forEach((file) => {
        dataTransfer.items.add(file);
        newFileNamesArray.push(file.name);
      });

      setFilesUpload(dataTransfer.files);
      setFileNames(newFileNamesArray);
    }
  };

  const handleFileRemoval = (index: number) => {
    const newFileNames = fileNames.filter((_, i) => i !== index);
    setFileNames(newFileNames);

    if (newFileNames.length === 0) {
      setFilesUpload(undefined);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSaveUploadFile = async () => {
    setIsLoading(true);
    let files: Material[] = [];
    if (filesUpload) {
      const resUpload = await FileService.uploadFile({
        files: filesUpload,
      });

      console.log(resUpload);

      // files = resUpload.data.listPath.map((path: string, index: number) => ({
      //   url: process.env.NEXT_PUBLIC_IMAGE_SERVER + "/" + path,
      //   name: fileNames[index],
      // }));
    }

    const firstFileUrl = files[0]?.url;
    try {
      const data = {
        file: firstFileUrl ? filesUpload : googleDocUrl,
        from: googleDocUrl ? UploadFileFrom3.DRIVE : UploadFileFrom3.LOCAL,
      };
      const res = await AiImage3Service.uploadFileChapter3(chapterId, {
        ...data,
        file: firstFileUrl || googleDocUrl,
      });

      if (res) {
        onClose();
        setChapterNumber("");
        setFileNames([]);
        setGoogleDocUrl("");
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Successfully",
            description: "Chapter created successfully",
            type: "success",
          })
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: (error.response?.data as any)?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Upload failed",
            type: "danger",
          })
        );
      }
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
      <div className="flex flex-col p-2">
        <div className="flex items-center gap-2 mb-4 mt-[60px]">
          <div className="flex items-center w-[125px] justify-end">
            <input
              ref={fileInputRef}
              type="file"
              id="fileUpload"
              onChange={handleFileChange}
              className="hidden"
              accept=".xls, .xlsx"
              disabled={!!googleDocUrl}
            />

            <label
              htmlFor="fileUpload"
              className={`cursor-pointer mr-[20px] ${
                googleDocUrl ? "opacity-50 pointer-events-none" : ""
              }`}
            >
              <UpFileIcon />
            </label>
            <IconGoogle />
          </div>

          <input
            type="text"
            value={googleDocUrl}
            className="w-[332px] border rounded-lg px-4 py-2 mb-2 outline-none"
            placeholder="Paste Google Docs URL"
            onChange={handleGoogleDocUrlChange}
            disabled={filesUpload && filesUpload.length > 0}
          />
        </div>
        <div className="ml-[70px]">
          {fileNames.length > 0 && (
            <ul className="mt-2">
              {fileNames.map((name, index) => (
                <li key={index} className="flex items-center">
                  <span className="mr-2">{name}</span>
                  <Button
                    onClick={() => handleFileRemoval(index)}
                    style={{
                      marginLeft: "10px",
                      color: "black",
                      border: "none",
                      borderRadius: "50%",
                      width: "20px",
                      height: "20px",
                      cursor: "pointer",
                    }}
                  >
                    <CloseIcon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex gap-4 mt-[30px] justify-center">
          <Button
            className="btn btn-primary btn-md w-[124px]"
            onClick={handleSaveUploadFile}
            disabled={(!filesUpload && !googleDocUrl) || isLoading}
          >
            Save
          </Button>
          <Button onClick={handleClose} className="btn btn-primary btn-md w-[124px]">
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default UploadFileModal3;
