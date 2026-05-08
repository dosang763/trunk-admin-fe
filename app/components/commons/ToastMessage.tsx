import React from "react";
import { useAppSelector } from "../../hooks/common";
import ToastMessageItem from "./ToastMessageItem";

const ToastMessage = () => {
  const { toastList } = useAppSelector((state) => state.toastMessage);

  return (
    <div
      className="fixed box-border transition-transform duration-500 ease-in-out top-5 right-3 flex flex-col-reverse justify-end"
      style={{ zIndex: 100 }}
    >
      {toastList.map((toast) => {
        return (
          <div key={toast.id}>
            <ToastMessageItem {...toast} />
          </div>
        );
      })}
    </div>
  );
};
export default ToastMessage;
