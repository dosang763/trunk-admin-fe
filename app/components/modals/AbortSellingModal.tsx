import React, { BaseHTMLAttributes } from "react";
import Modal from "../bases/Modal";

export interface IAbortSellingModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  onCloseHandler?: () => void;
}

export default function AbortSellingModal({
  container,
  onCloseHandler,
}: IAbortSellingModalProps): React.ReactElement {
  return (
    <Modal onCloseHandler={onCloseHandler} container={container}>
      <div className="text-white w-modal">
        <div className="text-3xl font-bold">Abort selling this item?</div>
      </div>
    </Modal>
  );
}
