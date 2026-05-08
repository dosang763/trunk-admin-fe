import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import { menuManagementAsyncActions } from "./menuManagementSlice";

const useLanguage = () => {
  const dispatch = useAppDispatch();
  const languageState = useAppSelector((state) => state.languageManagement);
  const getLanguage = useCallback(() => {
    dispatch(menuManagementAsyncActions.fetLanguagesSupport());
  }, []);
  return { ...languageState, getLanguage };
};

export default useLanguage;
