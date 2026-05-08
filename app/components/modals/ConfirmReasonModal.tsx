import React, { BaseHTMLAttributes, ReactNode, useCallback, useState } from "react";
import Modal from "../bases/Modal";
import { Button } from "../bases/Button";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import classNames from "classnames";

export interface IConfirmReasonModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  title?: string;
  content?: ReactNode;
  onConfirmHandler?: (reason: string) => void;
  onCancelHandler?: (reason: string) => void;
  confirmText?: string;
  cancelText?: string;
  customClassnameContent?: string;
  cssButtonConfirm?: string;
  cssButtonCancel?: string;
}

export default function ConfirmReasonModal({
  container,
  title,
  content,
  onConfirmHandler,
  onCancelHandler,
  confirmText = "Confirm",
  cancelText = "Cancel",
  customClassnameContent,
  cssButtonConfirm,
  cssButtonCancel,
}: IConfirmReasonModalProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const [reason, setReason] = useState("");

  const handleOnClickCancelButton = useCallback(() => {
    onCancelHandler?.(reason);
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, onCancelHandler, reason]);

  const handleOnClickConfirmButton = useCallback(() => {
    onConfirmHandler?.(reason);
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, onConfirmHandler, reason]);

  const disabled = reason.trim() === "";

  return (
    <Modal onCloseHandler={handleOnClickCancelButton} container={container}>
      <div className="mt-5 mb-8 leading-[22px] !text-[18px] text-center whitespace-pre-wrap">
        <div className="">{title}</div>

        <div className={classNames("", customClassnameContent)}>
          {content}
          <label className="flex mt-5 mb-1.5 font-bold" htmlFor="reason">
            Cancel & Refund Reason
          </label>
          <textarea
            id="reason"
            placeholder="Enter Reason"
            maxLength={500}
            className="w-full border p-2 rounded mb-2 border-[#171717]/20 outline-none overflow-hidden min-h-[150px] resize-none"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-5">
        <Button
          onClick={handleOnClickConfirmButton}
          className={classNames("btn btn-primary btn-lg", cssButtonConfirm)}
          disabled={disabled}
        >
          {confirmText}
        </Button>
        <Button
          onClick={handleOnClickCancelButton}
          className={classNames("btn btn-mono btn-lg", cssButtonCancel)}
          disabled={disabled}
        >
          {cancelText}
        </Button>
      </div>
    </Modal>
  );
}
