import React, { BaseHTMLAttributes } from "react";
import Modal from "../bases/Modal";

export interface IConfirmPurchaseModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  onCloseHandler?: () => void;
}

export default function ConfirmPurchaseModal({
  container,
  onCloseHandler,
}: IConfirmPurchaseModalProps): React.ReactElement {
  return (
    <Modal onCloseHandler={onCloseHandler} container={container}>
      <div className="text-white w-modal">
        <div className="text-3xl font-bold">Confirm your purchase</div>
      </div>
    </Modal>
  );
}
