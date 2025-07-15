import { useAppDispatch } from "@/app/hooks/common";
import DefaultHeader from "@/app/components/commons/DefaultHeader";
import useSubscription, { defaultLanguageSelected } from "./useSubscription";
import SelectBox from "@/app/components/bases/SelectBox";
import { languageManagementAsyncActions } from "../admin/languageManagementSlice";
import { useEffect, useMemo } from "react";
import SubscriptionTable from "./SubscriptionTable";
import { subscriptionAsyncActions } from "./subscriptionSlice";
import SearchFilter from "./SearchFilter";
import useTransaction from "./useTransaction";
import PaymentTransactionTable from "./PaymentTransactionTable";

const PaymentHistory = () => {
  const dispatch = useAppDispatch();
  const { paymentHistoryFilter } = useTransaction();
  // useEffect(() => {
  //   dispatch(languageManagementAsyncActions.fetchLanguageManagement());
  //   dispatch(subscriptionAsyncActions.getSubscriptionList());
  // }, [dispatch]);

  return (
    <>
      <DefaultHeader title="Admin > System Configuration > Language Management" />
      <div className="px-8 py-8 flex flex-col gap-5">
        <SearchFilter
          filter={paymentHistoryFilter}
          // onChangeFilters={handleChangeFilters}
          // onSearch={handleClickSearch}
        />
        <PaymentTransactionTable />
      </div>
    </>
  );
};

export default PaymentHistory;
