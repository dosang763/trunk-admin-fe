import { useCallback, useState } from "react";
import {
  memberSanctionsActions,
  memberSanctionsAsyncActions,
} from "../../features/memberSanctions/memberSanctionsSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { userAsyncActions } from "../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import LoadingIcon from "../icons/LoadingIcon";
import dayjs from "dayjs";

export interface IConfirmSanctionsModalProps {
  container: HTMLElement;
  propsState: { id: number; typeConfirm: "confirmSanctions" | "cancelSanctions" };
}

const ConfirmSanctionsActionsModal = ({ container, propsState }: IConfirmSanctionsModalProps) => {
  const { id, typeConfirm } = propsState;
  const dispatch = useAppDispatch();
  const { params } = useAppSelector((state) => state.memberSanctions);

  const [punishing, setPunishing] = useState<boolean>(false);

  const handleConfirmActions = useCallback(async () => {
    try {
      setPunishing(true);
      if (typeConfirm === "confirmSanctions") {
        await dispatch(
          memberSanctionsAsyncActions.sanctionsMember({
            userId: Number(id),
            type: params.type,
            reason: params.reasons || "",
            startDate: params.startTheBanTime
              ? dayjs(params.startTheBanTime).startOf("date").format("YYYY-MM-DD HH:mm:ss")
              : "",
            endDate: params.endTheBanTime
              ? dayjs(params.endTheBanTime).endOf("date").format("YYYY-MM-DD HH:mm:ss")
              : "",
            adminNote: params.notes || "",
          })
        ).unwrap();
      } else {
        // await dispatch(
        //   memberSanctionsAsyncActions.sanctionsMember({
        //     ...params,
        //     id,
        //     type: "none",
        //     reasons: "",
        //     notes: "",
        //   })
        // );
      }
      await dispatch(userAsyncActions.getBasicInfoMemberDetail({ id }));
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Member Sanctions",
          description: `${
            typeConfirm === "confirmSanctions"
              ? "Sanctions successfully"
              : "Cancel sanctions successfully "
          }`,
          type: "success",
        })
      );
    } catch (err) {
      console.log(err);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Member Sanctions",
          description: "Failed to sanctions",
          type: "danger",
        })
      );
    } finally {
      setPunishing(false);
      dispatch(modalSliceActions.clearAll());
      dispatch(memberSanctionsActions.setBGetInfo(false));
    }
  }, [dispatch, params, id, typeConfirm]);

  const handleCancelActions = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  return (
    <Modal container={container}>
      <div className="w-full flex items-center justify-center text-[24px] leading-[40px] font-semibold mb-3">
        {typeConfirm === "confirmSanctions" && "Do you want to impose sanctions?"}
        {typeConfirm === "cancelSanctions" && "Do you want to cancel the sanctions?"}
      </div>
      <div className="flex flex-row items-center justify-center gap-3">
        <Button
          className="btn btn-primary btn-md px-3 min-w-[72px]"
          onClick={handleConfirmActions}
          disabled={punishing}
        >
          {!punishing ? (
            <>Yes</>
          ) : (
            <>
              <LoadingIcon className="!w-[20px] !h-[20px] fill-icon-dark animate-spin" /> &ensp;{" "}
              {typeConfirm === "confirmSanctions" ? "Punishing" : "Canceling"}
            </>
          )}
        </Button>
        <Button
          className="btn btn-third btn-md px-3 min-w-[72px]"
          onClick={handleCancelActions}
          disabled={punishing}
        >
          No
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmSanctionsActionsModal;
