import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import {
  adminQuestionAndAnswerActions,
  adminQuestionAndAnswerAsyncActions,
  TQuestionAndAnswerFilters,
} from "./questionAndAnswerSlice";
import { useCallback } from "react";
import { TQuestionAndAnswerOptionsDetails, TQuestionAndAnswerParams } from "./questionAndAnswerAPI";

const useQuestionAndAnswer = () => {
  const dispatch = useAppDispatch();
  const questionAndAnswerState = useAppSelector((state) => state.adminQuestionAndAnswer);
  const { filters, listQuestion, loading, currentPage, currentSize } = questionAndAnswerState;

  const setIsLoading = useCallback(
    (value: boolean) => {
      dispatch(adminQuestionAndAnswerActions.handleSetLoading(value));
    },
    [dispatch]
  );
  const updateFilter = useCallback(
    (fieldData: Partial<TQuestionAndAnswerFilters>) => {
      dispatch(
        adminQuestionAndAnswerActions.handleChangeFilter({
          ...filters,
          ...fieldData,
        })
      );
    },
    [dispatch, filters]
  );
  const fetchQuestionAndAnswer = useCallback(
    (params?: Partial<TQuestionAndAnswerParams>) => {
      setIsLoading(true);
      dispatch(
        adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswer({
          fromTime: filters.fromTime,
          toTime: filters.toTime,
          status: filters.status,
          searchType: filters.searchType,
          keyword: filters.keyword,
          page: filters.page,
          take: filters.take,
          isRead: filters.isRead,
          dateType: filters.dateType,
          ...params,
        })
      )
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [filters, dispatch, setIsLoading]
  );
  const fetchQuestionAndAnswerDetail = useCallback(
    (id: number) => {
      dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerDetail({ id }));
    },
    [dispatch]
  );
  const addNewReponse = useCallback(
    (params: TQuestionAndAnswerOptionsDetails) => {
      return dispatch(adminQuestionAndAnswerAsyncActions.addNewReponse(params));
    },
    [dispatch]
  );
  const updateQuestionAndAnserDetail = useCallback(
    (params: TQuestionAndAnswerOptionsDetails) => {
      return dispatch(adminQuestionAndAnswerAsyncActions.updateQuestionAndAnserDetail(params));
    },
    [dispatch]
  );
  return {
    ...questionAndAnswerState,
    updateFilter,
    fetchQuestionAndAnswer,
    fetchQuestionAndAnswerDetail,
    setIsLoading,
    addNewReponse,
    updateQuestionAndAnserDetail,
  };
};

export default useQuestionAndAnswer;
