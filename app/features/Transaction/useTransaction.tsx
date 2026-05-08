import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { SEARCH_BY } from "@/app/utils/enum";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import transactionAPI from "./transactionAPI";
import {
  initialStateTransaction,
  IPaymentHistoryFilterParams,
  transactionActions,
  transactionAsyncActions,
} from "./transactionSlice";

const useTransaction = () => {
  const router = useRouter();
  const { email } = router.query;
  const dispatch = useAppDispatch();
  const transactionState = useAppSelector((state) => state.transaction);
  const { paymentHistoryFilter } = transactionState;
  const updateFilter = useCallback(
    (fieldData: Partial<IPaymentHistoryFilterParams>) => {
      dispatch(
        transactionActions.setPaymentHistoryFilter({
          ...paymentHistoryFilter,
          ...fieldData,
        })
      );
    },
    [dispatch, paymentHistoryFilter]
  );

  const onHandleSearch = useCallback(
    (data: IPaymentHistoryFilterParams) => {
      const params = removeEmptyElementFromObj({
        ...data,
        searchType: paymentHistoryFilter.searchBy,
      });
      dispatch(transactionAsyncActions.fetchPaymentHistory(params));
    },
    [paymentHistoryFilter, dispatch, updateFilter]
  );

  const fetchQuerySearch = useCallback(
    async (text: string) => {
      try {
        const params = removeEmptyElementFromObj({
          searchType: paymentHistoryFilter.searchBy,
          search: text,
        });
        const res = await transactionAPI.fetchPaymentHistory(params);
        const data = res.data.data;
        return {
          total: Number(data.total),
          data: data.payments.map((item) => {
            switch (paymentHistoryFilter.searchBy) {
              case SEARCH_BY.ID:
                return item.paymentId || null;
              case SEARCH_BY.REF:
                return item.ref || null;
              case SEARCH_BY.PURCHASE_IP:
                return item.paymentIp || null;
              case SEARCH_BY.TRANSACTION_ID:
                return item.providerOrderId || null;
              default:
                return null;
            }
          }),
          social: {} as any,
        };
      } catch {
        return null;
      }
    },
    [paymentHistoryFilter]
  );

  const onHandleChangePage = useCallback(
    (page: number) => {
      updateFilter({ page });
      onHandleSearch({ ...paymentHistoryFilter, page });
    },
    [paymentHistoryFilter, updateFilter, onHandleSearch]
  );

  const onHandleChangePerPage = useCallback(
    (limit: number) => {
      updateFilter({ limit, page: 1 });
      onHandleSearch({ ...paymentHistoryFilter, limit, page: 1 });
    },
    [paymentHistoryFilter, updateFilter, onHandleSearch]
  );

  const onRemoveEmail = useCallback(() => {
    updateFilter({ search: "" });
    if (email) {
      onHandleSearch({ ...paymentHistoryFilter, search: "" });
      const params = new URLSearchParams(router.query as Record<string, string>);
      params.delete("email");

      router.push({
        pathname: router.pathname,
        query: params.toString() ? Object.fromEntries(params) : {},
      });
    }
  }, [router, paymentHistoryFilter, updateFilter, onHandleSearch, email]);

  const onHandleSearchBtn = useCallback(() => {
    updateFilter({ ...paymentHistoryFilter, page: 1 });
    onHandleSearch({ ...paymentHistoryFilter, page: 1 });
  }, [paymentHistoryFilter, onHandleSearch, updateFilter]);

  useEffect(() => {
    if (email) {
      updateFilter({ ...initialStateTransaction.paymentHistoryFilter, search: email as string });
      onHandleSearch({ ...initialStateTransaction.paymentHistoryFilter, search: email as string });
    } else {
      onHandleSearch({ ...initialStateTransaction.paymentHistoryFilter, search: "" });
      updateFilter({ ...initialStateTransaction.paymentHistoryFilter, search: "" });
    }
  }, [dispatch, email]);

  return {
    ...transactionState,
    updateFilter,
    onHandleSearch,
    fetchQuerySearch,
    onHandleChangePage,
    onHandleChangePerPage,
    onRemoveEmail,
    onHandleSearchBtn,
  };
};

export default useTransaction;
