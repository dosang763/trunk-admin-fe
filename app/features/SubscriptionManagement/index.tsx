import { useAppDispatch } from "@/app/hooks/common";
import DefaultHeader from "@/app/components/commons/DefaultHeader";
import useSubscription, { defaultLanguageSelected } from "./useSubscription";
import SelectBox from "@/app/components/bases/SelectBox";
import { languageManagementAsyncActions } from "../admin/languageManagementSlice";
import { useEffect, useMemo } from "react";
import SubscriptionTable from "./SubscriptionTable";
import { subscriptionAsyncActions } from "./subscriptionSlice";

const SubscriptionManagement = () => {
  const dispatch = useAppDispatch();
  const { languageManagementList, languageSelected, setLanguageSelected } = useSubscription();
  const languageDisplay = useMemo(() => {
    if (languageSelected === defaultLanguageSelected) return languageManagementList;
    return languageManagementList.filter((i) => i.id === languageSelected);
  }, [languageManagementList, languageSelected, defaultLanguageSelected]);

  useEffect(() => {
    dispatch(languageManagementAsyncActions.fetchLanguageManagement());
    dispatch(subscriptionAsyncActions.getSubscriptionList());
  }, [dispatch]);

  return (
    <>
      <DefaultHeader title="Admin > System Configuration > Subscription" />
      <div className="px-8 py-8 flex flex-col gap-5">
        <div className="flex gap-5">
          <SelectBox
            defaultValue={languageSelected}
            options={[{ value: "All", id: -1 }, ...languageManagementList].map((i) => ({
              label: i.value,
              value: i.id,
            }))}
            onChange={(value) => setLanguageSelected(value as number)}
            customClassName="text-[14px] !w-[200px]"
            placeholder="Language"
          />
          <></>
        </div>
        {languageDisplay.map((i) => {
          return (
            <SubscriptionTable
              title={i.language}
              currency={i.currency}
              languageId={i.id}
              key={i.id}
            />
          );
        })}
      </div>
    </>
  );
};

export default SubscriptionManagement;
