import classNames from "classnames";
import { BaseHTMLAttributes, useCallback, useEffect } from "react";
import { authActions, authAsyncActions } from "../../features/auth/authSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import LoadingIcon from "../icons/LoadingIcon";

export interface IConfirmLogoutModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
}

const ConfirmLogoutModal = ({ container }: IConfirmLogoutModalProps) => {
  const dispatch = useAppDispatch();
  const { refreshToken, bLoadingRefreshToken } = useAppSelector((state) => state.auth);

  const handleOnConfirmBtnClicked = useCallback(async () => {
    if (!refreshToken) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Refresh token invalid",
          type: "danger",
        }),
      );
      dispatch(modalSliceActions.shiftFromQueue());
      return;
    }
    await dispatch(authAsyncActions.refreshToken(refreshToken));
    dispatch(modalSliceActions.shiftFromQueue());
    window.location.reload();
  }, [dispatch, refreshToken]);

  const handleOnCloseBtnClicked = useCallback(() => {
    dispatch(authActions.logout());
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  useEffect(() => {
    switch (bLoadingRefreshToken) {
      case "fulfilled":
        dispatch(authActions.setLoadingRefreshToken());
        break;
      case "rejected":
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Login failed",
            description: "Refresh token expired, please login again",
            type: "danger",
          }),
        );
        dispatch(authActions.setLoadingRefreshToken());
        break;
      default:
        break;
    }
  }, [dispatch, bLoadingRefreshToken]);

  return (
    <Modal container={container} bCloseBtn={false} bBlockClickBGCloseModal={true}>
      <div className={classNames("mt-5 mb-8 text-[21px] leading-[22px] text-center font-semibold")}>
        Would you like to continue login ?
      </div>
      <div className="grid grid-cols-2 gap-x-5">
        <Button onClick={handleOnConfirmBtnClicked} className="btn btn-primary btn-lg">
          {bLoadingRefreshToken === "pending" && (
            <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4">
              <LoadingIcon className="fill-icon-dark animate-spin" />
            </div>
          )}
          Yes
        </Button>
        <Button onClick={handleOnCloseBtnClicked} className="btn btn-mono btn-lg">
          No
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmLogoutModal;
