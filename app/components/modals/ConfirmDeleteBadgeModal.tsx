import React, { BaseHTMLAttributes, ReactNode, useCallback } from "react";
import { TBadgeListData } from "../../classes/BadgeList";
import { TOAST_MESSAGE } from "../../constants/constant";
import {
  badgeConfigurationActions,
  badgeConfigurationAsyncActions,
} from "../../features/configuration/badgeConfigurationSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import classNames from "classnames";

export interface IDeleteBadgeModal extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  title: string | undefined;
  content?: ReactNode;
  propsState?: unknown;
  customClassnameContent?: string;
}

export default function ConfirmDeleteBadgeModal({
  container,
  title,
  content,
  propsState,
  customClassnameContent,
}: IDeleteBadgeModal): React.ReactElement {
  const dispatch = useAppDispatch();
  const { id } = propsState as TBadgeListData;

  const handleOnCloseBtnClicked = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleOnConfirmBtnClicked = useCallback(() => {
    if (id?.toString().includes("fakeID")) {
      dispatch(badgeConfigurationActions.removeBadge(id));
      dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.DELETE_SUCCESS));
    } else {
      dispatch(badgeConfigurationAsyncActions.deleteBadgeList(id));
    }
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, id]);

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
