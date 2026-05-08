import {
  TVipMembershipOptions,
  vipMembershipActions,
  vipMembershipAsyncActions,
} from "@/app/features/vipMembeship/vipMembershipSlice";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { memberSanctionsActions } from "../../features/memberSanctions/memberSanctionsSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { TDatePicker } from "../UserActivityTrackingComponent";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import axios, { AxiosError } from "axios";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { IErrorResponse } from "@/app/shared/types/type";
import { modalSliceActions } from "@/app/features/modal/modal";
import { IActiveVip } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import { formatDate } from "@/app/utils/formatDate";
import vipMembershipAPI from "@/app/features/vipMembeship/vipMembershipApi";

export interface IModalVipMembershipProps {
  container: HTMLElement;
  onActionHandler?: (data?: any) => void;
  propsState?: {
    activeVip?: IActiveVip;
  };
}

const ModalVipMembership = ({
  container,
  onActionHandler,
  propsState,
}: IModalVipMembershipProps) => {
  const dispatch = useAppDispatch();
  const { params } = useAppSelector((state) => state.vipMembership);
  const { memberDetail } = useAppSelector((state) => state.user);

  const [isInvalidFromDate, setIsInvalidFromDate] = useState<boolean>(false);
  const [isInvalidToDate, setIsInvalidToDate] = useState<boolean>(false);

  const isEditMode = !!propsState?.activeVip?.id;

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: isEditMode ? moment("1900-01-01").valueOf() : moment().valueOf(),
      minDate: isEditMode ? "1900-01-01" : moment().format("YYYY-MM-DD"),
      maxValue: moment("9999-12-31").valueOf(),
      maxDate: moment("9999-12-31").format("YYYY-MM-DD"),
    };
  }, [params, isEditMode]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: params.startDate
        ? moment(params.startDate).valueOf()
        : isEditMode
        ? moment("1900-01-01").valueOf()
        : moment().valueOf(),
      minDate: params.startDate
        ? moment(params.startDate).format("YYYY-MM-DD")
        : isEditMode
        ? "1900-01-01"
        : moment().format("YYYY-MM-DD"),
      maxValue: moment("9999-12-31").valueOf(),
      maxDate: moment("9999-12-31").format("YYYY-MM-DD"),
    };
  }, [params, isEditMode]);

  const handleChangeparams = useCallback(
    (value: string | TVipMembershipOptions, keyToChange: keyof TVipMembershipOptions) => {
      dispatch(
        vipMembershipActions.setVipMembershipParams({
          ...params,
          [keyToChange]: value,
        })
      );
    },
    [dispatch, params]
  );

  const handleConfirmSanctions = useCallback(async () => {
    try {
      await dispatch(
        vipMembershipAsyncActions.confirmVipMembership({
          userId: memberDetail.id,
          reason: params.reason,
          adminNote: params.adminNote,
          startDate: params.startDate || "",
          endDate: params.endDate || "",
        })
      ).unwrap();
      dispatch(vipMembershipActions.resetVipMembershipParams());
      onActionHandler?.();
      dispatch(modalSliceActions.shiftFromQueue());
    } catch (error) {
      const isAxiosErr = axios.isAxiosError(error as AxiosError<IErrorResponse>);
      const message = isAxiosErr
        ? (error as AxiosError<IErrorResponse>).response?.data?.message
        : (error as any)?.error?.message || "Something went wrong";
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: message,
          type: "danger",
        })
      );
    } finally {
      dispatch(vipMembershipActions.handleSetLoading(false));
    }
  }, [dispatch, memberDetail.id, params]);

  const handleDeleteVipMembership = useCallback(async () => {
    try {
      await vipMembershipAPI.deleteVipMembership(memberDetail.id);
      dispatch(vipMembershipActions.resetVipMembershipParams());
      onActionHandler?.();
      dispatch(modalSliceActions.shiftFromQueue());
    } catch (error) {
      const isAxiosErr = axios.isAxiosError(error as AxiosError<IErrorResponse>);
      const message = isAxiosErr
        ? (error as AxiosError<IErrorResponse>).response?.data?.message
        : (error as any)?.error?.message || "Something went wrong";
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: message,
          type: "danger",
        })
      );
    } finally {
      dispatch(vipMembershipActions.handleSetLoading(false));
    }
  }, [dispatch, memberDetail.id]);

  useEffect(() => {
    // Set initial values from activeVip if available
    if (propsState?.activeVip?.id) {
      const activeVip = propsState.activeVip;

      dispatch(
        vipMembershipActions.setVipMembershipParams({
          userId: memberDetail.id,
          reason: activeVip.reason || "",
          adminNote: activeVip.adminNote || "",
          startDate: formatDate(activeVip.startDate, "YYYY-MM-DD", true),
          endDate: formatDate(activeVip.endDate, "YYYY-MM-DD", true),
        })
      );
    } else {
      // Reset to default values if no activeVip
      dispatch(
        vipMembershipActions.setVipMembershipParams({
          userId: memberDetail.id,
          reason: "",
          adminNote: "",
          startDate: moment().format("YYYY-MM-DD"),
          endDate: moment().add(1, "month").format("YYYY-MM-DD"),
        })
      );
    }
  }, [propsState?.activeVip, memberDetail.id, dispatch]);

  useEffect(() => {
    const today = new Date().setHours(0, 0, 0, 0);

    const start = params.startDate ? new Date(params.startDate).setHours(0, 0, 0, 0) : undefined;
    const end = params.endDate ? new Date(params.endDate).setHours(0, 0, 0, 0) : undefined;

    if (isEditMode) {
      if (start !== undefined && end !== undefined && start > end) {
        setIsInvalidFromDate(true);
        setIsInvalidToDate(true);
      } else {
        setIsInvalidFromDate(false);
        setIsInvalidToDate(false);
      }
    } else {
      if (start !== undefined && (start < today || (end !== undefined && start > end))) {
        setIsInvalidFromDate(true);
      } else {
        setIsInvalidFromDate(false);
      }

      if (end !== undefined && (end < today || (start !== undefined && end < start))) {
        setIsInvalidToDate(true);
      } else {
        setIsInvalidToDate(false);
      }
    }
  }, [params, propsState?.activeVip?.id]);

  return (
    <Modal
      container={container}
      onCloseHandler={() => dispatch(memberSanctionsActions.setBGetInfo(false))}
      className="w-[775px]"
    >
      <div className="flex flex-row items-start w-modal mb-3 text-[28px] text-[#171717] leading-[40px] font-bold">
        VIP Membership
      </div>
      <div className="relative mt-9 text-base w-full grid grid-cols-[1.5fr_4fr] grid-rows-[0.5fr_0.75fr_1fr_1fr] gap-y-4 overflow-hidden">
        <div className="self-center text-left text-[#171717]/50 font-semibold">Email Address</div>
        <div className="self-center text-left pl-6 text-sky-600 underline">
          {memberDetail.email}
        </div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">
          VIP Membership Period
        </div>
        <div className="flex flex-row items-center justify-left gap-2 pl-6">
          <div className="relative">
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px]"
              style={{
                color: "#000000 !important",
                WebkitTextFillColor: "#000000",
              }}
              value={params.startDate}
              min={fromDatePicker.minDate}
              max={fromDatePicker.maxDate}
              onChange={(e) => handleChangeparams(e.target.value, "startDate")}
            />
            {isInvalidFromDate && (
              <div className="absolute w-full top-[90%] text-[10px] text-red-600 flex items-center justify-end">
                Invalid Date
              </div>
            )}
          </div>

          <div className="relative">
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px]"
              style={{
                color: "#000000 !important",
                WebkitTextFillColor: "#000000",
              }}
              value={params.endDate}
              min={toDatePicker.minDate}
              max={toDatePicker.maxDate}
              onChange={(e) => handleChangeparams(e.target.value, "endDate")}
            />
            {isInvalidToDate && (
              <div className="absolute w-full top-[90%] text-[10px] text-red-600 flex items-center justify-end">
                Invalid Date
              </div>
            )}
          </div>
        </div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">Reasons</div>
        <div className="self-center text-left w-full h-fit pl-6">
          <textarea
            value={params.reason}
            className="w-full h-[60px] input-border cursor-text text-[14px] px-3 rounded-md"
            onChange={(e) => handleChangeparams(e.target.value, "reason")}
          />
        </div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">Admin Notes</div>
        <div className="self-center text-left w-full h-fit pl-6">
          <textarea
            value={params.adminNote}
            className="w-full h-[60px] input-border cursor-text text-[14px] px-3 rounded-md"
            onChange={(e) => handleChangeparams(e.target.value, "adminNote")}
          />
        </div>
      </div>
      <div className="w-full h-fit flex items-center justify-center mt-6 gap-3">
        <Button
          className="btn btn-green-primary btn-md"
          onClick={handleConfirmSanctions}
          disabled={!params.reason || !params.adminNote || isInvalidFromDate || isInvalidToDate}
        >
          Confirm
        </Button>
        {isEditMode && (
          <Button className="btn btn-primary btn-md" onClick={handleDeleteVipMembership}>
            Remove VIP Membership
          </Button>
        )}
      </div>
    </Modal>
  );
};

export default ModalVipMembership;
