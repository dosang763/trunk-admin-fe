import classNames from "classnames";
import React, { BaseHTMLAttributes, ReactNode } from "react";
import Modal from "../bases/Modal";

export interface IAnnoucementModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  content?: ReactNode;
  kind?: "warning" | "success" | "error" | "normal";
  tittle?: string;
  onCloseHandler?: () => void;
}

export default function AnnoucementModal({
  container,
  title,
  content = "",
  onCloseHandler,
  kind = "normal",
}: IAnnoucementModalProps): React.ReactElement {
  return (
    <Modal onCloseHandler={onCloseHandler} container={container}>
      <div className="w-modal">
        <div
          className={classNames("text-[28px] leading-[40px] font-bold", {
            "mb-3 border-b border-b-[#171717]/10": title && content,
          })}
        >
          {title}
        </div>
        <div className="text-[#171717] text-center ">{content}</div>
      </div>
    </Modal>
  );
}
