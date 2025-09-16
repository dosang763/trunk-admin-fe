import { useAppDispatch } from "@/app/hooks/common";
import DefaultHeader from "@/app/components/commons/DefaultHeader";
import SearchFilter from "./SearchFilter";
import useTransaction from "./useTransaction";
import PaymentTransactionTable from "./PaymentTransactionTable";
import { useEffect } from "react";

const PaymentHistory = () => {
  const dispatch = useAppDispatch();
  const { paymentHistoryFilter, updateFilter, onHandleSearch, fetchQuerySearch, onRemoveEmail } =
    useTransaction();
  useEffect(() => {
    onHandleSearch(paymentHistoryFilter);
  }, [dispatch]);
  return (
    <>
      <DefaultHeader title="Admin > Transaction > Payment History" />
      <div className="px-8 py-8 flex flex-col gap-5">
        <SearchFilter
          filter={paymentHistoryFilter}
          onChangeFilters={updateFilter}
          onSearch={onHandleSearch.bind(null, paymentHistoryFilter)}
          onSearchQuery={fetchQuerySearch}
          onRemoveEmail={onRemoveEmail}
        />
        <PaymentTransactionTable />
      </div>
    </>
  );
};

export default PaymentHistory;
