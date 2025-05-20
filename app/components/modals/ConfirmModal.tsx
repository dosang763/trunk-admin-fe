import React, { BaseHTMLAttributes, ReactNode, useCallback } from "react";
import Modal from "../bases/Modal";
import { Button } from "../bases/Button";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import classNames from "classnames";

export interface IConfirmModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  title?: string;
  content?: ReactNode;
  onConfirmHandler?: () => void;
  onCancelHandler?: () => void;
  confirmText?: string;
  cancelText?: string;
  customClassnameContent?: string;
}

export default function AnnoucementModal({
  container,
  title,
  content,
  onConfirmHandler,
  onCancelHandler,
  confirmText = "Confirm",
  cancelText = "Cancel",
  customClassnameContent,
}: IConfirmModalProps): React.ReactElement {
  const dispatch = useAppDispatch();

  const handleOnClickCancelButton = useCallback(() => {
    onCancelHandler?.();
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, onCancelHandler]);

  const handleOnClickConfirmButton = useCallback(() => {
    onConfirmHandler && onConfirmHandler();
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, onConfirmHandler]);

  return (
    <Modal onCloseHandler={handleOnClickCancelButton} container={container}>
      <div className="w-modal text-[21px] text-center text-[#171717] leading-[40px] font-bold mb-3">
        {title}
      </div>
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
        <Button onClick={handleOnClickConfirmButton} className="btn btn-primary btn-lg">
          {confirmText}
        </Button>
        <Button onClick={handleOnClickCancelButton} className="btn btn-mono btn-lg">
          {cancelText}
        </Button>
      </div>
    </Modal>
  );
}
