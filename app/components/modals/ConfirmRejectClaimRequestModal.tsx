import { AxiosError } from "axios";
import BigNumber from "bignumber.js";
import React, { useCallback } from "react";
import claimAPI from "../../features/claim/claimAPI";
import { claimRequestsActions, claimRequestsAsyncActions } from "../../features/claim/claimSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { shortenString } from "../../utils/format";
import { removeEmptyElementFromObj } from "../../utils/utils";
import { MSG_ERROR } from "../../utils/validation";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { IConfirmApproveClaimRequestModal } from "./ConfirmApproveClaimRequestModal";

export default function ConfirmRejectClaimRequestModal({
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
        dispatch(modalSliceActions.shiftFromQueue());
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Rejected Successfully",
            description: `You have rejected the claim request of user ${propsState.email}`,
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
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        Reject Claim Request
      </div>
      <hr className="border-t-2 border-[#171717]/10"></hr>
      <div className="my-9 text-[16px] leading-[22px] text-[#171717]">
        <div className="flex flex-row justify-between items-center">
          <div className="font-semibold">Email address</div>
          <div>{shortenString(propsState.email, 40)}</div>
        </div>
        <div className="flex flex-row justify-between items-center mt-4">
          <div className="font-semibold">Asset</div>
          {propsState.asset?.nfts?.type
            ? `${propsState.asset?.nfts?.type} ${propsState.asset?.nfts?.value}`
            : `${shortenString(propsState.asset.amount, 30)} ${propsState.asset?.tokenType}`}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-5">
        <Button onClick={handleOnClickConfirmButton} className="btn btn-primary btn-lg">
          Confirm
        </Button>
        <Button onClick={handleOnClickCancelButton} className="btn btn-mono btn-lg">
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
