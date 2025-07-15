import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import { IPaymentHistoryFilterParams, transactionActions } from "./transactionSlice";

const useTransaction = () => {
  const dispatch = useAppDispatch();
  const transactionState = useAppSelector((state) => state.transaction);
  const { paymentHistoryFilter } = transactionState;

  const updateFilter = useCallback(
    (fieldData: Partial<IPaymentHistoryFilterParams>) => {
      dispatch(
        transactionActions.setPaymentHistoryFilter({
          ...paymentHistoryFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, paymentHistoryFilter]
  );
  return { ...transactionState, updateFilter };
};

export default useTransaction;
