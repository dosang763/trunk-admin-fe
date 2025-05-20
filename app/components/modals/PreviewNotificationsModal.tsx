import moment from "moment";
import React, { BaseHTMLAttributes, useCallback } from "react";
import { convertToHTML } from "../../utils/format";
import Modal from "../bases/Modal";

export type TDataParamsModals = {
  description: string;
  title: string;
  createdAt?: string;
};

export interface IPreviewNotificationsModal extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  data: TDataParamsModals;
  onCloseHandler?: () => void;
}

export default function PreviewNotificationsModal({
  container,
  onCloseHandler,
  data,
}: IPreviewNotificationsModal): React.ReactElement {
  return (
    <Modal onCloseHandler={onCloseHandler} className="max-w-[480px]" container={container}>
      <div className="text-white max-h-[50vh] w-[100vw] scrollbar-thin">
        <div className="text-[32px] leading-[42px] font-bold text-black mb-[20px]">
          {data.title}
        </div>
        <div className="text-[14px] leading-[18px] text-[#00000080] mb-[32px]">
          <>
            {moment(data.createdAt ? data.createdAt : new Date().getTime()).format("MMM DD, YYYY")}
          </>
        </div>
        <div
          className="ck-content text-black"
          dangerouslySetInnerHTML={convertToHTML(data.description)}
        ></div>
      </div>
    </Modal>
  );
}
