import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import { languageManagementAsyncActions } from "./languageManagementSlice";

const useLanguage = () => {
  const dispatch = useAppDispatch();
  const languageState = useAppSelector((state) => state.languageManagement);
  const getLanguage = useCallback(() => {
    dispatch(languageManagementAsyncActions.fetchLanguageManagement());
  }, []);
  return { ...languageState, getLanguage };
};

export default useLanguage;
