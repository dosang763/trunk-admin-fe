import React, { BaseHTMLAttributes, ReactNode, useCallback } from "react";
import { TItemConfigurationData } from "../../classes/ItemConfiguration";
import { TOAST_MESSAGE } from "../../constants/constant";
import {
  itemConfigurationActions,
  itemConfigurationAsyncActions,
} from "../../features/configuration/itemConfigurationSlice";

import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import classNames from "classnames";

export interface IDeleteItemModal extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  title: string | undefined;
  content?: ReactNode;
  propsState?: unknown;
  customClassnameContent?: string;
}

export default function ConfirmDeleteItemConfiguration({
  container,
  title,
  content,
  propsState,
  customClassnameContent,
}: IDeleteItemModal): React.ReactElement {
  const dispatch = useAppDispatch();
  const { id, itemType, level } = propsState as TItemConfigurationData;

  const handleOnCloseBtnClicked = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleOnConfirmBtnClicked = useCallback(() => {
    if (id?.toString().includes("fakeID")) {
      dispatch(itemConfigurationActions.removeItem(id));
      dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.DELETE_SUCCESS));
    } else {
      dispatch(itemConfigurationAsyncActions.deleteItemList({ itemType, level }));
    }
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, id, itemType, level]);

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
