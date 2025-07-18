import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback, useState } from "react";
import { subscriptionActions } from "./subscriptionSlice";
import { ISubscriptionManagementState } from "./types";

export const defaultLanguageSelected = -1;

const useSubscription = () => {
  const dispatch = useAppDispatch();
  const subscriptionState = useAppSelector((state) => state.subscription);
  const { languageManagementList } = useAppSelector((state) => state.languageManagement);

  const [languageSelected, setLanguageSelected] = useState<number>(defaultLanguageSelected);

  const onHandleChangeField = useCallback(
    (id: number, data: Partial<ISubscriptionManagementState>) => {
      dispatch(subscriptionActions.changeMultiFieldSubscription({ id, data }));
    },
    [dispatch]
  );
  const onHandleChangeValue = useCallback(
    (id: number, value: unknown, fieldName: keyof ISubscriptionManagementState) => {
      dispatch(subscriptionActions.changeFieldOfSubscription({ id, fieldName, value }));
    },
    [dispatch]
  );
  return {
    ...subscriptionState,
    languageManagementList,
    languageSelected,
    setLanguageSelected,
    onHandleChangeField,
    onHandleChangeValue,
  };
};

export default useSubscription;
