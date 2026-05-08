import React, { useCallback, useState } from "react";
import { badgeConfigurationAsyncActions } from "../features/configuration/badgeConfigurationSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch } from "../hooks/common";
import { ALLOWED_IMAGE } from "../utils/validate";
import { UploadInput } from "./bases/UploadInput";
import CamearaIcon from "./icons/CameraIcon";
import OpenFolderIcon from "./icons/OpenFolderIcon";
import LoadingIcon from "./icons/LoadingIcon";

type Props = {
  id: number | string;
  src?: string | undefined;
  alt?: string;
  something?: boolean;
};
function ImageBadgeConfiguation({ src, id }: Props) {
  const dispatch = useAppDispatch();
  const [isAddingImage, setIsAddingImage] = useState<boolean>(false);

  const onChangedImageHandler = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      setIsAddingImage(true);
      const file = e.target.files[0];

      if (!file) return;
      const isMatchImageType = file.name.match(ALLOWED_IMAGE);
      const size = parseFloat((file.size / (1024 * 1024)).toFixed(2));

      if (!isMatchImageType || size > 7) {
        return dispatch(
          modalSliceActions.addToQueue({
            type: "popup/announcement",
            title: "Upload error",
            content:
              "Your image could not be uploaded. Images should be less than or equal to 7 MB and saved as PNG, JPG files",
          })
        );
      }
      await dispatch(
        badgeConfigurationAsyncActions.uploadBadgeImage({
          file,
          folder: "badge",
          id,
        })
      );
      setIsAddingImage(false);
    },
    [dispatch, id]
  );
  return (
    <>
      {!isAddingImage ? (
        <div className="w-[48px] h-[52px] flex justify-center items-center">
          {src && (
            <div className="w-full h-full relative">
              <div
                className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url(${src})` }}
              ></div>
              <div className="absolute bottom-0 -right-2 w-[20px] h-[20px]">
                <label htmlFor={`file${id}`}>
                  <CamearaIcon />
                </label>
                <UploadInput className="hidden" id={`file${id}`} onChange={onChangedImageHandler} />
              </div>
            </div>
          )}
          {!src && (
            <div className="w-[20px] h-[20px]">
              <label htmlFor={`file${id}`}>
                <OpenFolderIcon className="fill-[#171717]" />
              </label>
              <UploadInput onChange={onChangedImageHandler} className="hidden" id={`file${id}`} />
            </div>
          )}
        </div>
      ) : (
        <div className="h-[48px] w-[51px] flex items-center justify-center">
          <LoadingIcon className="!w-[24px] !h-[24px] fill-icon-dark animate-spin" />
        </div>
      )}
    </>
  );
}

export default ImageBadgeConfiguation;
