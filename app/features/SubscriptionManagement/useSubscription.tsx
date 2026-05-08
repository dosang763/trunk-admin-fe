import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { subscriptionActions } from "./subscriptionSlice";
import { ISubscriptionManagementState } from "./types";

export const defaultLanguageSelected = -1;

type UseSubscriptionReturn = {
  subscriptionList: import("./types").ISubscriptionManagementState[];
  subscriptionAddNew: import("./types").ISubscriptionAddNewData[];
  loading: boolean;
  languageSelected: number;
  setLanguageSelected: Dispatch<SetStateAction<number>>;
  onHandleChangeField: (
    id: number,
    data: Partial<ISubscriptionManagementState>
  ) => void;
  onHandleChangeValue: (
    id: number,
    value: unknown,
    fieldName: keyof ISubscriptionManagementState
  ) => void;
};

const useSubscription = (): UseSubscriptionReturn => {
  const dispatch = useAppDispatch();
  const subscriptionState = useAppSelector((state) => state.subscription);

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
    languageSelected,
    setLanguageSelected,
    onHandleChangeField,
    onHandleChangeValue,
  };
};

export default useSubscription;
