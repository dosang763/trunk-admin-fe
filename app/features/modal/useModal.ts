import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import { modalSliceActions } from "./modal";
import { TModalData } from "@/app/classes/Modal";

const useModal = () => {
  const dispatch = useAppDispatch();
  const modalState = useAppSelector((state) => state.modal);
  const shift = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const openModal = useCallback(
    (data: TModalData) => {
      dispatch(modalSliceActions.addToQueue(data));
    },
    [dispatch]
  );
  return { ...modalState, shift, openModal };
};

export default useModal;
