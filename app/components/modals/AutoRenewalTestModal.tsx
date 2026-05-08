import { useCallback } from "react";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import axios from "axios";
import userAPI from "@/app/features/user/userAPI";

export interface IAutoRenewalTestModalProps {
  container: HTMLElement;
  propsState: {
    id: number;
    isWhitelistedForTestingPlans: boolean;
  };
  onActionHandler?: (data?: any) => void;
}

const AutoRenewalTestModal = ({
  container,
  propsState,
  onActionHandler,
}: IAutoRenewalTestModalProps) => {
  const { id, isWhitelistedForTestingPlans } = propsState;
  const dispatch = useAppDispatch();

  const handleConfirmToggle = useCallback(async () => {
    try {
      await userAPI.toggleSubscriptionTestingPlanWhitelist({ userId: Number(id) });

      // Trigger refresh callback then close modal
      onActionHandler?.();
      dispatch(modalSliceActions.shiftFromQueue());
    } catch (error) {
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Update Auto-Renewal Test failed",
            type: "danger",
          })
        );
      }
    }
  }, [dispatch, id, onActionHandler]);

  const handleCancel = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  return (
    <Modal container={container}>
      <div className="relative mt-9">
        <p className="text-[20px] text-[#171717] whitespace-pre-line text-center">
          {isWhitelistedForTestingPlans === true
            ? "Do you want to disable the\n Auto-Renewal Test for this ID?"
            : "Do you want to enable the\n Auto-Renewal Test for this ID?"}
        </p>
      </div>
      <div className="w-full flex items-center justify-center gap-3 mt-6">
        <Button className="btn btn-primary btn-md" onClick={handleCancel}>
          Cancel
        </Button>
        <Button className="btn btn-green-primary btn-md" onClick={handleConfirmToggle}>
          Confirm
        </Button>
      </div>
    </Modal>
  );
};

export default AutoRenewalTestModal;
