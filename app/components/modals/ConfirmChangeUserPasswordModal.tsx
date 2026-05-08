import { useCallback, useState } from "react";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { useAppDispatch } from "../../hooks/common";
import { modalSliceActions } from "../../features/modal/modal";
import userAPI from "../../features/user/userAPI";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import LoadingIcon from "../icons/LoadingIcon";
import { AxiosError } from "axios";
import { IErrorResponse } from "@/app/shared/types/type";

export interface IConfirmChangeUserPasswordNodalProps {
  container: HTMLElement;
  propsState: {
    id: string;
    email: string;
    password: string;
  };
}

const ConfirmChangeUserPasswordModal = ({
  container,
  propsState,
}: IConfirmChangeUserPasswordNodalProps) => {
  const { id, email, password: newPassword } = propsState;
  const dispatch = useAppDispatch();
  const [updating, setUpdating] = useState<boolean>(false);

  const handleCancelActions = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/change-password",
        propsState: {
          id: Number(id),
          email,
          password: newPassword,
        },
      })
    );
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, id, email, newPassword]);

  const handleConfirmActions = useCallback(async () => {
    try {
      setUpdating(true);
      await userAPI.adminChangePasswordUser({ userId: Number(id), password: newPassword });
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Admin Change User Password",
          description: "Change password successfully",
          type: "success",
        })
      );
    } catch (err) {
      const errorData = (err as AxiosError<IErrorResponse>).response?.data;
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Admin Change User Password",
          description: errorData?.message,
          type: "danger",
        })
      );
      setUpdating(false);
    } finally {
      dispatch(modalSliceActions.clearAll());
    }
  }, [dispatch, id, newPassword]);

  return (
    <Modal container={container}>
      <div className="w-full flex items-center justify-center text-[24px] leading-[40px] font-semibold mb-3">
        Do you want to change password?
      </div>
      <div className="flex flex-row items-center justify-center gap-3">
        <Button
          className="btn btn-primary btn-md px-3 min-w-[72px]"
          onClick={handleConfirmActions}
          disabled={updating}
        >
          {!updating ? (
            "Yes"
          ) : (
            <>
              <LoadingIcon className="!w-[20px] !h-[20px] fill-icon-dark animate-spin" />
              &ensp;Changing
            </>
          )}
        </Button>
        <Button className="btn btn-third btn-md px-3 min-w-[72px]" onClick={handleCancelActions}>
          No
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmChangeUserPasswordModal;
