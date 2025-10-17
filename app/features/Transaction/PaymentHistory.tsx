import DefaultHeader from "@/app/components/commons/DefaultHeader";
import PaymentTransactionTable from "./PaymentTransactionTable";
import SearchFilter from "./SearchFilter";
import useTransaction from "./useTransaction";

const PaymentHistory = () => {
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
