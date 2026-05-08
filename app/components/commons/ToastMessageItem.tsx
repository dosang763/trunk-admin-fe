import classNames from "classnames";
import React, { useCallback, useEffect } from "react";
import { IToast, toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import CloseToastIcon from "../icons/CloseToastIcon";
import ErrorIcon from "../icons/ErrorIcon";
import SuccessIcon from "../icons/SuccessIcon";

const TOAST_TIME = 5000;

function ToastMessageItem({ id, title, description, type }: IToast) {
  const dispatch = useAppDispatch();
  const colorList = {
    success: "bg-[#EAFFF3] border-[#27AE60] text-[#FFF]",
    danger: "bg-[#fee2e2] border-[#ef4444] text-[#FFF]",
    info: "bg-[#f8f9fa] border-[#f8f9fa] text-[#000]",
    warning: "bg-[#f1f5f9] border-[#f1f5f9] text-[#000]",
  };

  const iconList = {
    success: <SuccessIcon />,
    danger: <ErrorIcon />,
    info: <SuccessIcon />,
    warning: <SuccessIcon />,
  };

  const handleOnCloseBtnClicked = useCallback(
    (index: number) => {
      dispatch(toastMessageActions.removeToastMessage(index));
    },
    [dispatch],
  );

  useEffect(() => {
    if (!id) return;
    const timeout = setTimeout(() => {
      dispatch(toastMessageActions.removeToastMessage(id));
    }, TOAST_TIME);
    return () => {
      clearTimeout(timeout);
    };
  }, [dispatch, id]);

  return (
    <div
      className={classNames(
        "relative animate-[toastIn_5s_ease-in-out_forwards] transition-all overflow-hidden",
        "w-96 m-h-20 py-4 pr-[44px] pl-12 rounded-xl mt-2 border-[2px] origin-right",
        colorList[type],
      )}
    >
      <div className="top-4 left-4 w-5 absolute">{iconList[type]}</div>

      <div>
        <p className="text-[16px] leading-[22px] text-[#171717]/90 font-bold mb-1">{title}</p>
        <p className="text-[14px] leading-5 text-[#171717]/70 break-words">{description}</p>
      </div>

      <button
        onClick={() => {
          if (!id) return;
          handleOnCloseBtnClicked(id);
        }}
        className="absolute w-4 top-5 right-5"
      >
        <CloseToastIcon />
      </button>
    </div>
  );
}

export default ToastMessageItem;
