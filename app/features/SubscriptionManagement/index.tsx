import SelectBox from "@/app/components/bases/SelectBox";
import DefaultHeader from "@/app/components/commons/DefaultHeader";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useEffect, useMemo } from "react";
import SubscriptionTable from "./SubscriptionTable";
import { subscriptionAsyncActions } from "./subscriptionSlice";
import useSubscription, { defaultLanguageSelected } from "./useSubscription";

const SubscriptionManagement = () => {
  const dispatch = useAppDispatch();
  const { languageSelected, setLanguageSelected } = useSubscription();

  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  const languageDisplay = useMemo(() => {
    if (languageSelected === defaultLanguageSelected) return languagesSupport;
    return languagesSupport.filter((i) => i.id === languageSelected);
  }, [languagesSupport, languageSelected, defaultLanguageSelected]);

  useEffect(() => {
    dispatch(subscriptionAsyncActions.getSubscriptionList());
  }, [dispatch]);

  return (
    <>
      <DefaultHeader title="Admin > System Configuration > Subscription" />
      <div className="px-8 py-8 flex flex-col gap-5">
        <div className="flex gap-5">
          <SelectBox
            defaultValue={languageSelected}
            options={[
              { label: "All", value: -1 },
              ...languagesSupport.map((item) => ({ label: item.name, value: item.id })),
            ]}
            onChange={(value) => setLanguageSelected(value as number)}
            customClassName="text-[14px] !w-[200px]"
            placeholder="Language"
          />
          <></>
        </div>
        {languageDisplay.map((i) => {
          return (
            <SubscriptionTable
              title={i.name}
              currency={i.currency}
              languageId={i.id}
              languageCode={i.code}
              key={i.id}
            />
          );
        })}
      </div>
    </>
  );
};

export default SubscriptionManagement;
