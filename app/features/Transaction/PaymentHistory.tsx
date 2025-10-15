import { useAppDispatch } from "@/app/hooks/common";
import DefaultHeader from "@/app/components/commons/DefaultHeader";
import SearchFilter from "./SearchFilter";
import useTransaction from "./useTransaction";
import PaymentTransactionTable from "./PaymentTransactionTable";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { initialStateTransaction, transactionActions } from "./transactionSlice";

const PaymentHistory = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { email } = router.query;
  const {
    paymentHistoryFilter,
    updateFilter,
    onHandleSearch,
    fetchQuerySearch,
    onRemoveEmail,
    loading,
    paymentHistoryList,
    total,
    totalAmountKrw,
    onHandleChangePage,
    onHandleChangePerPage,
  } = useTransaction();

  useEffect(() => {
    dispatch(
      transactionActions.setPaymentHistoryFilter({
        ...initialStateTransaction.paymentHistoryFilter,
      })
    );
    if (email) {
      updateFilter({ search: email as string });
      onHandleSearch({ ...initialStateTransaction.paymentHistoryFilter, search: email as string });
    } else {
      onHandleSearch(initialStateTransaction.paymentHistoryFilter);
    };
  }, [dispatch, email]);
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
        <PaymentTransactionTable
          loading={loading}
          paymentHistoryList={paymentHistoryList}
          total={total}
          totalAmountKrw={totalAmountKrw}
          onHandleChangePage={onHandleChangePage}
          onHandleChangePerPage={onHandleChangePerPage}
          paymentHistoryFilter={paymentHistoryFilter}
        />
      </div>
    </>
  );
};

export default PaymentHistory;
