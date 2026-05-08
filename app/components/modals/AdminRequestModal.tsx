import { useCallback, useEffect, useState } from "react";
import adminAPI, { TAdminRequestOptions } from "../../features/admin/adminAPI";
import { adminActions } from "../../features/admin/adminSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { getBasicInfoMemberDetail } from "../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { formatIntBalance } from "../../utils/format";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import RadioButton from "../bases/RadioButton";
import LoadingIcon from "../icons/LoadingIcon";

export interface IAdminRequestModalProps {
  container: HTMLElement;
  userId?: number;
}

const AdminRequestModal = ({ container, userId }: IAdminRequestModalProps) => {
  const { adminRequest } = adminAPI;
  const dispatch = useAppDispatch();
  const { memberDetail } = useAppSelector((state) => state.user);
  const { requestStats } = useAppSelector((state) => state.admin);
  const [message, setMessage] = useState<string>("");
  const [disableApply, setDisableApply] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);

  // const handleChangeStats = useCallback(
  //   (value: string | number | null | undefined, keyToChange: keyof TAdminRequestOptions) => {
  //     dispatch(adminActions.setAdminRequestStats({ ...requestStats, [keyToChange]: value }));
  //     switch (requestStats.payment) {
  //       case "sgt":
  //         if (
  //           requestStats.category === "deduct" &&
  //           Number(value) > Number(memberDetail.GTAvailable)
  //         )
  //           setMessage("User's current balance is insufficient.");
  //         else setMessage("");
  //         break;
  //       case "srt":
  //         if (
  //           requestStats.category === "deduct" &&
  //           Number(value) > Number(memberDetail.RTAvailable)
  //         )
  //           setMessage("User's current balance is insufficient.");
  //         else setMessage("");
  //         break;
  //       case "stamina":
  //         if (
  //           requestStats.category === "payment" &&
  //           Number(value) > 100 - Number(memberDetail.stamina)
  //         )
  //           setMessage("Total Stamina should be less than or equal to 100.");
  //         else if (
  //           requestStats.category === "deduct" &&
  //           Number(value) > Number(memberDetail.stamina)
  //         )
  //           setMessage("User's current Stamina is insufficient.");
  //         else setMessage("");
  //         break;
  //       case "hp":
  //         if (requestStats.category === "payment" && Number(value) > 100 - Number(memberDetail.hp))
  //           setMessage("Total HP should be less than or equal to 100.");
  //         else if (requestStats.category === "deduct" && Number(value) > Number(memberDetail.hp))
  //           setMessage("User's current HP is insufficient.");
  //         else setMessage("");
  //         break;
  //       default:
  //         break;
  //     }
  //   },
  //   [
  //     dispatch,
  //     requestStats,
  //     memberDetail.GTAvailable,
  //     memberDetail.RTAvailable,
  //     memberDetail.hp,
  //     memberDetail.stamina,
  //   ],
  // );

  const handleClickCancel = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleClickConfirm = useCallback(async () => {
    if (!userId) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Admin Request",
          description: "Can not recognize user's information",
          type: "danger",
        })
      );
      dispatch(modalSliceActions.shiftFromQueue());
      return;
    }
    setUpdating(true);
    await adminRequest({
      ...requestStats,
      user_id: userId,
      number: Number(requestStats.number),
    });
    dispatch(
      toastMessageActions.addToastMessage({
        title: "Admin Request",
        description: "Post request successfully",
        type: "success",
      })
    );
    setUpdating(false);
    dispatch(modalSliceActions.shiftFromQueue());
  }, [userId, dispatch, adminRequest, requestStats]);

  useEffect(() => {
    if (!userId) return;
    dispatch(getBasicInfoMemberDetail({ id: userId }));
  }, [userId, dispatch]);

  useEffect(() => {
    if (!requestStats.number || message || updating) setDisableApply(true);
    else setDisableApply(false);
  }, [requestStats, message, updating]);

  useEffect(() => {
    dispatch(adminActions.setAdminRequestStats({ ...requestStats, number: "" }));
  }, [requestStats.category, requestStats.payment]);

  return (
    <Modal container={container}>
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        Admin Request
      </div>
      <div className="relative mt-9 text-base w-full flex flex-col gap-6 overflow-hidden">
        <div className="grid grid-cols-[1fr_3fr]">
          <div className="self-center text-left text-[#171717]/50 font-semibold">Coins Owned</div>
          {/* <div className="self-center text-left pl-6">
            FLKZ {formatIntBalance(memberDetail.GTAvailable, 4)} / EP{" "}
            {formatIntBalance(memberDetail.RTAvailable, 4)} / ST {memberDetail.stamina}% / HP{" "}
            {memberDetail.hp}%
          </div> */}
        </div>
        <div className="grid grid-cols-[1fr_3fr]">
          <div className="self-center text-left text-[#171717]/50 font-semibold">Category</div>
          <div className="flex flex-row items-center justify-left gap-6 pl-6">
            <RadioButton
              checked={requestStats?.category === "payment"}
              data-value="payment"
              // onClick={(e) =>
              //   handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "category")
              // }
            >
              Payment
            </RadioButton>
            <RadioButton
              checked={requestStats?.category === "deduct"}
              data-value="deduct"
              // onClick={(e) =>
              //   handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "category")
              // }
            >
              Deduct
            </RadioButton>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_3fr]">
          <div className="self-center text-left text-[#171717]/50 font-semibold">
            Type of Payment
          </div>
          <div className="flex flex-row items-center justify-left pl-6 gap-4">
            <RadioButton
              checked={requestStats?.payment === "sgt"}
              data-value="sgt"
              // onClick={(e) =>
              //   handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "payment")
              // }
            >
              FLKZ
            </RadioButton>
            <RadioButton
              checked={requestStats?.payment === "srt"}
              data-value="srt"
              // onClick={(e) =>
              //   handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "payment")
              // }
            >
              EP
            </RadioButton>
            <RadioButton
              checked={requestStats?.payment === "stamina"}
              data-value="stamina"
              // onClick={(e) =>
              //   handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "payment")
              // }
            >
              Stamina
            </RadioButton>
            <RadioButton
              checked={requestStats?.payment === "hp"}
              data-value="hp"
              // onClick={(e) =>
              //   handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "payment")
              // }
            >
              HP
            </RadioButton>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_3fr]">
          <div className="self-center text-left text-[#171717]/50 font-semibold">Input Value</div>
          <div className="flex flex-row items-center justify-left pl-6 w-full">
            <Input
              className="input-border input-sm text-center w-3/4"
              value={requestStats?.number}
              // onChange={(e) => handleChangeStats(e.target.value, "number")}
              onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
              placeholder="Input Number"
            />
          </div>
        </div>
        <div className="grid grid-cols-[1fr_3fr]">
          <div className="self-center text-left text-[#171717]/50 font-semibold">Memo</div>
          <div className="flex items-center justify-left pl-6 w-full">
            <Input
              className="input-border input-sm text-center w-3/4"
              value={requestStats?.memo}
              // onChange={(e) => handleChangeStats(e.target.value, "memo")}
            />
          </div>
        </div>
        <div className="absolute w-full top-[180px] right-[100px] font-semibold text-[#dc2626] text-[12px] text-right">
          {message}
        </div>
      </div>
      <div className="mt-9 text-base w-full flex flex-row items-center justify-end gap-5">
        <Button className="btn btn-primary btn-md" onClick={handleClickCancel}>
          Cancel
        </Button>
        <Button
          className="btn btn-primary btn-md bg-[#65a30d] hover:bg-[#6bd170]"
          onClick={handleClickConfirm}
          disabled={disableApply}
        >
          {updating ? (
            <>
              <LoadingIcon className="!w-[20px] !h-[20px] fill-icon-dark animate-spin" /> &ensp;
              Confirming
            </>
          ) : (
            <>Confirm</>
          )}
        </Button>
      </div>
    </Modal>
  );
};

export default AdminRequestModal;
