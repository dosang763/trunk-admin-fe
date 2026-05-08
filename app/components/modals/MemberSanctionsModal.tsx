import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TTypeSanctions } from "../../features/memberSanctions/memberSanctionsAPI";
import {
  TParamsMemberSanctions,
  memberSanctionsActions,
} from "../../features/memberSanctions/memberSanctionsSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { userAsyncActions } from "../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { TDatePicker } from "../UserActivityTrackingComponent";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import RadioButton from "../bases/RadioButton";

export interface IMemberSanctionsModalProps {
  container: HTMLElement;
}

const MemberSanctionsModal = ({ container }: IMemberSanctionsModalProps) => {
  const dispatch = useAppDispatch();
  const { params, originParams, bGetInfo } = useAppSelector((state) => state.memberSanctions);
  const { memberDetail } = useAppSelector((state) => state.user);

  const [isInvalidFromDate, setIsInvalidFromDate] = useState<boolean>(false);
  const [isInvalidToDate, setIsInvalidToDate] = useState<boolean>(false);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment().valueOf(),
      minDate: moment().format("YYYY-MM-DD"),
      maxValue: moment(params.endTheBanTime).valueOf(),
      maxDate: moment(params.endTheBanTime).format("YYYY-MM-DD"),
    };
  }, [params]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(params.startTheBanTime).valueOf(),
      minDate: moment(params.startTheBanTime).format("YYYY-MM-DD"),
      maxValue: moment("9999-12-31").valueOf(),
      maxDate: moment("9999-12-31").format("YYYY-MM-DD"),
    };
  }, [params]);

  const handleChangeparams = useCallback(
    (value: string | TTypeSanctions, keyToChange: keyof TParamsMemberSanctions) => {
      dispatch(
        memberSanctionsActions.setMemberSanctionsParams({
          ...params,
          [keyToChange]: value,
        }),
      );
    },
    [dispatch, params],
  );

  const handleConfirmSanctions = useCallback(() => {
    dispatch(
      modalSliceActions.addToFirstIndexOfQueue({
        type: "popup/confirm-sanctions-actions",
        propsState: { id: memberDetail.id, typeConfirm: "confirmSanctions" },
      }),
    );
  }, [dispatch, memberDetail.id]);

  const handleCancelSanctions = useCallback(() => {
    dispatch(
      modalSliceActions.addToFirstIndexOfQueue({
        type: "popup/confirm-sanctions-actions",
        propsState: { id: memberDetail.id, typeConfirm: "cancelSanctions" },
      }),
    );
  }, [dispatch, memberDetail.id]);

  useEffect(() => {
    if (memberDetail.id && !bGetInfo) {
      dispatch(memberSanctionsActions.resetMemberSanctionsParams());
      dispatch(userAsyncActions.getBasicInfoMemberDetail({ id: memberDetail.id }));
      dispatch(memberSanctionsActions.setBGetInfo(true));
    }
  }, [dispatch, memberDetail.id]);

  useEffect(() => {
    if (
      params.startTheBanTime &&
      (new Date(params.startTheBanTime).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0) ||
        (params.endTheBanTime &&
          params.startTheBanTime &&
          new Date(params.startTheBanTime).setHours(0, 0, 0, 0) >
            new Date(params.endTheBanTime).setHours(0, 0, 0, 0))) &&
      params.startTheBanTime !== originParams.startTheBanTime
    )
      setIsInvalidFromDate(true);
    else setIsInvalidFromDate(false);
    if (
      params.endTheBanTime &&
      (new Date(params.endTheBanTime).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0) ||
        (params.startTheBanTime &&
          params.endTheBanTime &&
          new Date(params.endTheBanTime).setHours(0, 0, 0, 0) <
            new Date(params.startTheBanTime).setHours(0, 0, 0, 0))) &&
      params.endTheBanTime !== originParams.endTheBanTime
    )
      setIsInvalidToDate(true);
    else setIsInvalidToDate(false);
  }, [params]);

  return (
    <Modal
      container={container}
      onCloseHandler={() => dispatch(memberSanctionsActions.setBGetInfo(false))}
      className="w-[789px]"
    >
      <div className="flex flex-row items-start w-modal mb-3 text-[28px] text-[#171717] leading-[40px] font-bold">
        Member Sanctions
      </div>
      <div className="relative mt-9 text-base w-full grid grid-cols-[1fr_4fr] grid-rows-[0.5fr_0.75fr_1fr_1fr] gap-y-4 overflow-hidden">
        <div className="self-center text-left text-[#171717]/50 font-semibold">Email Address</div>
        <div className="self-center text-left pl-6 text-sky-600 underline">
          {memberDetail.email}
        </div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">
          Sanctions period
        </div>
        <div className="flex flex-row items-center justify-left gap-6 pl-6">
          <RadioButton
            checked={params.type === "permanent"}
            data-value="permanent"
            onClick={(e) =>
              handleChangeparams(e.currentTarget.getAttribute("data-value") || "", "type")
            }
          >
            Permanent
          </RadioButton>
          <RadioButton
            checked={params.type === "period"}
            data-value="period"
            onClick={(e) =>
              handleChangeparams(e.currentTarget.getAttribute("data-value") || "", "type")
            }
          >
            Period
          </RadioButton>
          {params.type === "period" && (
            <>
              <div className="relative w-full">
                <Input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px]"
                  style={{
                    color: "#000000 !important",
                    WebkitTextFillColor: "#000000",
                  }}
                  value={params.startTheBanTime}
                  min={fromDatePicker.minDate}
                  max={fromDatePicker.maxDate}
                  onChange={(e) => handleChangeparams(e.target.value, "startTheBanTime")}
                />
                {isInvalidFromDate && (
                  <div className="absolute w-full top-[90%] text-[10px] text-red-600 flex items-center justify-end">
                    The Sanction Invalid Date
                  </div>
                )}
              </div>
              ~
              <div className="relative w-full">
                <Input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px]"
                  style={{
                    color: "#000000 !important",
                    WebkitTextFillColor: "#000000",
                  }}
                  value={params.endTheBanTime}
                  min={toDatePicker.minDate}
                  max={toDatePicker.maxDate}
                  onChange={(e) => handleChangeparams(e.target.value, "endTheBanTime")}
                />
                {isInvalidToDate && (
                  <div className="absolute w-full top-[90%] text-[10px] text-red-600 flex items-center justify-end">
                    The Sanction Invalid Date
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">Reasons</div>
        <div className="self-center text-left w-full h-fit pl-6">
          <textarea
            value={params.reasons}
            className="w-full h-[60px] input-border cursor-text text-[14px] px-3 rounded-md"
            onChange={(e) => handleChangeparams(e.target.value, "reasons")}
          />
        </div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">Admin Notes</div>
        <div className="self-center text-left w-full h-fit pl-6">
          <textarea
            value={params.notes}
            className="w-full h-[60px] input-border cursor-text text-[14px] px-3 rounded-md"
            onChange={(e) => handleChangeparams(e.target.value, "notes")}
          />
        </div>
      </div>
      <div className="w-full h-fit flex items-center justify-center mt-6 gap-3">
        {params && params.status === "banned" && (
          <Button className="btn btn-primary btn-md" onClick={handleCancelSanctions}>
            Cancel
          </Button>
        )}
        <Button
          className="btn btn-green-primary btn-md"
          onClick={handleConfirmSanctions}
          disabled={
            params.type === "none" ||
            !params.reasons ||
            !params.notes ||
            isInvalidFromDate ||
            isInvalidToDate
          }
        >
          Confirm
        </Button>
      </div>
    </Modal>
  );
};

export default MemberSanctionsModal;
