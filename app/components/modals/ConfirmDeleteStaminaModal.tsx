import React, { BaseHTMLAttributes, ReactNode, useCallback } from "react";
import { earningActions } from "../../features/configuration/earningSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import { earningAsyncActions, TStaminaEffect } from "../../features/configuration/earningSlice";
import classNames from "classnames";
export interface IDeleteEarningStaminaModal extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  title: string | undefined;
  content?: ReactNode;
  propsState?: unknown;
  customClassnameContent?: string;
}

export default function ConfirmDeleteStaminaModal({
  container,
  title,
  content,
  propsState,
  customClassnameContent,
}: IDeleteEarningStaminaModal): React.ReactElement {
  const dispatch = useAppDispatch();
  const earningState = useAppSelector((state) => state.earning);
  const { index } = propsState as TStaminaEffect;

  const handleOnCloseBtnClicked = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleOnConfirmBtnClicked = useCallback(() => {
    if (typeof index === "undefined") {
      dispatch(modalSliceActions.shiftFromQueue());
      return;
    }
    const staminaEffect = earningState.earningConfig[earningState.token].staminaEffects[index];
    if (!staminaEffect.id) {
      dispatch(earningActions.removeStaminaEffect([earningState.token, staminaEffect]));
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Deleted successfully",
          description: "The record has been deleted successfully",
          type: "success",
        }),
      );
    } else {
      dispatch(
        earningAsyncActions.deleteEarningStaminaEffect({
          id: staminaEffect.id,
          index,
        }),
      );
    }
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, earningState.earningConfig, earningState.token, index]);

  return (
    <Modal container={container}>
      <div className="w-modal text-[28px] leading-[40px] font-bold mb-3">{title}</div>
      {title && content && <hr className="border-t-2 border-[#171717]/10"></hr>}
      <div
        className={classNames(
          "mt-5 mb-8 text-[21px] leading-[22px] text-center",
          customClassnameContent,
        )}
      >
        {content}
      </div>
      <div className="grid grid-cols-2 gap-x-5">
        <Button onClick={handleOnConfirmBtnClicked} className="btn btn-primary btn-lg">
          Delete
        </Button>
        <Button onClick={handleOnCloseBtnClicked} className="btn btn-mono btn-lg">
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
