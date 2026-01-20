import { useCallback, useState } from "react";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { comicAsyncActions } from "../../features/content/comic/comicSlice";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import LoadingIcon from "../icons/LoadingIcon";

export interface IConfirmAdultImageProps {
  container: HTMLElement;
  propsState: {
    id?: number;
    typeConfirm: "updateAdult";
    adultType?: string;
    totalAdultComics?: number;
  };
}

const ConfirmAdultImage = ({ container, propsState }: IConfirmAdultImageProps) => {
  const { typeConfirm, adultType, totalAdultComics } = propsState;
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirmActions = useCallback(async () => {
    if (typeConfirm === "updateAdult" && adultType) {
      setIsLoading(true);
      try {
        await dispatch(
          comicAsyncActions.bulkUpdateAdultImageType({ adultImageType: adultType }),
        ).unwrap();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update Adult Image Type",
            description: "Update successfully",
            type: "success",
          }),
        );
        dispatch(modalSliceActions.clearAll());
      } catch (error) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update Adult Image Type",
            description: "Update failed",
            type: "danger",
          }),
        );
      } finally {
        setIsLoading(false);
      }
    }
  }, [dispatch, typeConfirm, adultType]);

  const handleCancel = () => {
    dispatch(modalSliceActions.shiftFromQueue());
  };

  return (
    <Modal container={container} className="w-[400px]">
      <div className="w-full text-center text-[20px]  mb-3 whitespace-pre-line mt-9">
        {typeConfirm === "updateAdult" &&
          `Selected Adult${adultType} banner will be\n applied to “${
            totalAdultComics || 0
          }” titles. Proceed?`}
      </div>
      <div className="flex flex-row items-center justify-center gap-3 mt-8">
        <Button className="btn btn-primary btn-md px-3 " onClick={handleCancel}>
          Cancel
        </Button>
        <Button
          className="btn btn-green-primary btn-md"
          onClick={handleConfirmActions}
          disabled={isLoading}
        >
          {isLoading ? <LoadingIcon className="animate-spin" /> : "Confirm"}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmAdultImage;
