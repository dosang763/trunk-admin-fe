import { BaseHTMLAttributes, ReactElement, useCallback, useState } from "react";
import {
  characterAttributeActions,
  characterAttributeAsyncActions,
} from "../../features/configuration/characterAttributeConfigurationSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { ALLOWED_IMAGE } from "../../utils/validate";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { UploadInput } from "../bases/UploadInput";
import DeleteImageIcon from "../icons/DeleteImageIcon";
import LoadingIcon from "../icons/LoadingIcon";

export interface IUploadCharacterImageModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  tittle?: string;
  propsState: unknown;
}

const UploadCharacterImageModal = ({
  container,
  title,
  propsState,
}: IUploadCharacterImageModalProps): ReactElement => {
  const dispatch = useAppDispatch();
  const { list } = useAppSelector((state) => state.characterAttributeConfiguration);

  const [isAddingImage, setIsAddingImage] = useState<boolean>(false);

  const handleOnCloseBtnClicked = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const onDeleteImageClickedHandler = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      const url = target.getAttribute("data-url" || "");
      //Warning if delte the last image
      const imgQuantity = list[propsState as number].itemImageUrls.length;
      if (imgQuantity <= 1) {
        return dispatch(
          modalSliceActions.addToFirstIndexOfQueue({
            type: "popup/announcement",
            title: "Can't delete the last image",
            content: "Image storage can not be empty.",
          }),
        );
      }
      if (!url) return;
      dispatch(characterAttributeActions.removeImage({ index: propsState as number, url }));
    },
    [dispatch, list, propsState],
  );
  const renderContent = useCallback(() => {
    const data = list.find((it, i) => i === (propsState as number));
    if (!data) return;
    if (data.itemImageUrls && data.itemImageUrls.length > 0) {
      {
        return (
          <>
            {data.itemImageUrls.map((image, i) => (
              <div
                key={i}
                className="h-[100px] w-[100px] border border-[#1717171A]/10 rounded-md relative"
              >
                <div
                  data-url={image.url}
                  onClick={onDeleteImageClickedHandler}
                  className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2"
                >
                  <DeleteImageIcon />
                </div>
                <div
                  className="w-[100px] h-[100px] bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${image.url})` }}
                ></div>
              </div>
            ))}
            {isAddingImage && (
              <div className="h-[100px] w-[100px] flex items-center justify-center">
                <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
              </div>
            )}
          </>
        );
      }
    }
    return "Not found image";
  }, [list, onDeleteImageClickedHandler, propsState, isAddingImage]);

  const onClikedAddImagesHandler = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      setIsAddingImage(true);
      const files = e.target.files;

      if (!files.length) return;
      const isMatchImageType = Array.from(files)
        .map((file) => file.name.match(ALLOWED_IMAGE))
        .every((file) => file);

      const istMatchImageSize = Array.from(files)
        .map((file) => parseFloat((file.size / (1024 * 1024)).toFixed(2)))
        .every((file) => file < 7);

      if (!isMatchImageType || !istMatchImageSize) {
        return dispatch(
          modalSliceActions.addToFirstIndexOfQueue({
            type: "popup/announcement",
            title: "Upload error",
            content:
              "Your image could not be uploaded. Images should be less than or equal to 7 MB and saved as PNG, JPG, JPEG files",
          }),
        );
      }

      await dispatch(
        characterAttributeAsyncActions.uploadCharacterImage({
          files,
          folder: "common",
          index: propsState as number,
        }),
      );
      setIsAddingImage(false);
      dispatch(characterAttributeActions.resetErrorCharacter());
    },
    [dispatch, propsState],
  );

  return (
    <Modal container={container}>
      <div className="w-modal text-[28px] leading-[40px] font-bold pb-3 border-b border-b-[#171717]/10">
        {title}
      </div>
      <div className="grid grid-cols-4 gap-4 py-6 pr-4 max-h-[380px] overflow-x-hidden overflow-auto scrollbar-thin">
        {renderContent()}
      </div>
      <div className="grid grid-cols-2 gap-x-5">
        <div className="w-full flex">
          <label htmlFor={`item${list[propsState as number].id}`} className="w-full">
            <div className="btn btn-primary btn-lg grow w-full">Add</div>
          </label>
          <UploadInput
            onChange={onClikedAddImagesHandler}
            multiple
            id={`item${list[propsState as number].id}`}
            className="hidden"
          />
        </div>

        <Button onClick={handleOnCloseBtnClicked} className="btn btn-mono btn-lg">
          Cancel
        </Button>
      </div>
    </Modal>
  );
};

export default UploadCharacterImageModal;
