import { useCallback, useMemo } from "react";
import { distributeNftActions } from "../features/distributeNft/distributeNftSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { ALLOWED_IMAGE } from "../utils/validate";
import { UploadInput } from "./bases/UploadInput";
import CamearaIcon from "./icons/CameraIcon";
import OpenFolderIcon from "./icons/OpenFolderIcon";

interface Props {
  id?: number | string;
  src?: string;
  alt?: string;
}

const ImageDistributeNft = ({ id, src }: Props) => {
  const dispatch = useAppDispatch();
  const { fileImageLocal } = useAppSelector((state) => state.distributeNft);

  const handleChangeImage = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      const file = e.target.files[0];

      if (!file) return;
      const isMatchImageType = file.name.match(ALLOWED_IMAGE);
      const size = parseFloat((file.size / (1024 * 1024)).toFixed(2));

      if (!isMatchImageType || size > 7) {
        dispatch(
          modalSliceActions.addToFirstIndexOfQueue({
            type: "popup/announcement",
            title: "Upload error",
            content:
              "Your image could not be uploaded. Images should be less than or equal to 7 MB and saved as PNG, JPG files",
          })
        );
        return;
      }
      dispatch(distributeNftActions.setFileImageLocal(file));
    },
    [dispatch]
  );

  const imgUrlPreview: string = useMemo(() => {
    return fileImageLocal ? URL.createObjectURL(fileImageLocal as Blob) : "";
  }, [fileImageLocal]);

  return (
    <div className="flex justify-center items-center">
      {fileImageLocal ? (
        <div className="w-full h-full relative">
          <div
            className="w-[39px] h-[39px] bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${imgUrlPreview})`,
            }}
          />
          <div className="absolute bottom-0 -right-2 w-[20px] h-[20px]">
            <label htmlFor={`file${id}`}>
              <CamearaIcon />
            </label>
            <UploadInput className="hidden" id={`file${id}`} onChange={handleChangeImage} />
          </div>
        </div>
      ) : (
        <>
          {src ? (
            <div className="w-full h-full relative">
              <div
                className="w-[39px] h-[39px] bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: `url(${src})`,
                }}
              ></div>
              <div className="absolute bottom-0 -right-2 w-[20px] h-[20px]">
                <label htmlFor={`file${id}`}>
                  <CamearaIcon />
                </label>
                <UploadInput className="hidden" id={`file${id}`} onChange={handleChangeImage} />
              </div>
            </div>
          ) : (
            <div className="w-[20px] h-[20px]">
              <label htmlFor={`file${id}`}>
                <OpenFolderIcon className="fill-[#171717]" />
              </label>
              <UploadInput onChange={handleChangeImage} className="hidden" id={`file${id}`} />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ImageDistributeNft;
