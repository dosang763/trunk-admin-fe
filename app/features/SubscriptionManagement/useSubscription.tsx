import { useAppSelector } from "@/app/hooks/common";
import { useState } from "react";

export const defaultLanguageSelected = -1;

const useSubscription = () => {
  const subscriptionState = useAppSelector((state) => state.subscription);
  const { languageManagementList } = useAppSelector((state) => state.languageManagement);

  const [languageSelected, setLanguageSelected] = useState<number>(defaultLanguageSelected);
  return {
    ...subscriptionState,
    languageManagementList,
    languageSelected,
    setLanguageSelected,
  };
};

export default useSubscription;
