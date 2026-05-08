import React, { BaseHTMLAttributes } from "react";
import Modal from "../bases/Modal";

export interface IMakeOfferModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  onCloseHandler?: () => void;
}

export default function MakeOfferModal({
  container,
  onCloseHandler,
}: IMakeOfferModalProps): React.ReactElement {
  return (
    <Modal onCloseHandler={onCloseHandler} container={container}>
      <div className="text-white w-modal">
        <div className="text-3xl font-bold">Make an offer</div>
      </div>
    </Modal>
  );
}
