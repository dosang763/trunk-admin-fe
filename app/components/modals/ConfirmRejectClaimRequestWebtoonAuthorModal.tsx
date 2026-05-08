import { AxiosError } from "axios";
import BigNumber from "bignumber.js";
import React, { useCallback } from "react";
import claimAPI from "../../features/claim/claimAPI";
import { claimRequestsActions, claimRequestsAsyncActions } from "../../features/claim/claimSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { removeEmptyElementFromObj } from "../../utils/utils";
import { MSG_ERROR } from "../../utils/validation";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { IConfirmApproveClaimRequestModal } from "./ConfirmApproveClaimRequestModal";

export default function ConfirmRejectClaimRequestWebtoonAuthorModal({
  container,
  propsState,
}: IConfirmApproveClaimRequestModal): React.ReactElement {
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.claim);

  const handleOnClickCancelButton = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleOnClickConfirmButton = useCallback(async () => {
    try {
      const res = await claimAPI.rejectRequest({ id: propsState.id });
      if (res.status === 200) {
        if (propsState.setIsRefeshData) propsState.setIsRefeshData(true);
        dispatch(modalSliceActions.shiftFromQueue());
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Rejected Successfully",
            description: `You have rejected the claim request of author ${propsState.webtoonAuthor?.name}`,
            type: "success",
          }),
        );
      }
    } catch (error) {
      const errorData = (error as AxiosError).response?.data;
      if ((errorData as { type: string })?.type === MSG_ERROR.RECORD_NOT_EXIST.type) {
        dispatch(modalSliceActions.shiftFromQueue());
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Reject unsuccessfully",
            description: "This request does not exist.",
            type: "danger",
          }),
        );
      }
    }
    setTimeout(() => {
      if (
        filters.page === 1 ||
        new BigNumber(filters.page || 1)
          .minus(1)
          .times(filters.limit || 1)
          .plus(1)
          .lt(filters.total || 1)
      ) {
        const args = removeEmptyElementFromObj({ ...filters, status: "0" });
        delete args.total;
        dispatch(claimRequestsAsyncActions.fetchClaimRequestList(args));
      } else {
        dispatch(
          claimRequestsActions.handleChangeFilter({
            ...filters,
            page: new BigNumber(filters.page || 1).minus(1).toNumber() || 1,
          }),
        );
      }
    }, 1000);
  }, [dispatch, filters, propsState.email, propsState.id]);

  return (
    <Modal onCloseHandler={handleOnClickCancelButton} container={container}>
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-8">
        Would you like to Reject?
      </div>
      <div className="grid grid-cols-2 gap-x-5">
        <Button onClick={handleOnClickCancelButton} className="btn btn-mono btn-lg">
          Cancel
        </Button>
        <Button onClick={handleOnClickConfirmButton} className="btn btn-primary btn-lg">
          Confirm
        </Button>
      </div>
    </Modal>
  );
}
