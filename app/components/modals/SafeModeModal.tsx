import { useCallback } from "react";
import { modalSliceActions } from "../../features/modal/modal";
import { userAsyncActions } from "../../features/user/userSlice";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import axios from "axios";

export interface ISafeModeModalProps {
  container: HTMLElement;
  propsState: {
    id: number;
    safeModeAvailable: boolean;
  };
  onActionHandler?: (data?: any) => void;
}

const SafeModeModal = ({ container, propsState, onActionHandler }: ISafeModeModalProps) => {
  const { id, safeModeAvailable } = propsState;
  const dispatch = useAppDispatch();

  const handleConfirmSafeMode = useCallback(async () => {
    try {
      await dispatch(
        userAsyncActions.updateSafeMode({
          userId: Number(id),
          safeModeAvailable: !safeModeAvailable,
        })
      ).unwrap();

      // Call the onActionHandler callback before closing the modal
      onActionHandler?.();
      dispatch(modalSliceActions.shiftFromQueue());
    } catch (error) {
      console.error("Error updating safe mode:", error);
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Update safe mode failed",
            type: "danger",
          })
        );
      }
    }
  }, [dispatch, id, safeModeAvailable, onActionHandler]);

  const handleCancel = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  return (
    <Modal container={container}>
      <div className="relative mt-9">
        <p className="text-[20px] text-[#171717] whitespace-pre-line text-center">
          {safeModeAvailable === false
            ? `Would you like to disable the "Family Safe"\n country restriction feature for this ID?`
            : `Would you like to enable the "Family Safe"\n country restriction feature for this ID?`}
        </p>
      </div>
      <div className="w-full flex items-center justify-center gap-3 mt-6">
        <Button className="btn btn-primary btn-md" onClick={handleCancel}>
          Cancel
        </Button>
        <Button className="btn btn-green-primary btn-md" onClick={handleConfirmSafeMode}>
          Confirm
        </Button>
      </div>
    </Modal>
  );
};

export default SafeModeModal;
