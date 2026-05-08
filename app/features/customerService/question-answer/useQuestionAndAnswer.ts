import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import {
  adminQuestionAndAnswerActions,
  adminQuestionAndAnswerAsyncActions,
  TQuestionAndAnswerFilters,
} from "./questionAndAnswerSlice";
import { useCallback } from "react";
import { TQuestionAndAnswerOptionsDetails, TQuestionAndAnswerParams } from "./questionAndAnswerAPI";
import { IUpdateAutoReplyParams } from "@/app/shared/types/adminSetting.type";
import adminSettingAPI from "../../configuration/adminSettingAPI";

const useQuestionAndAnswer = () => {
  const dispatch = useAppDispatch();
  const questionAndAnswerState = useAppSelector((state) => state.adminQuestionAndAnswer);
  const { filters } = questionAndAnswerState;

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
          limit: filters.limit,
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

  const fetchQuestionAndAnswerDetailById = useCallback(
    (id: number) => {
      setIsLoading(true);
      dispatch(
        adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerDetailById({
          userId: id,
          page: filters.page,
          limit: filters.limit,
        })
      )
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [filters, dispatch, setIsLoading]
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
  const fetchAutoReply = useCallback(async () => {
    return dispatch(adminQuestionAndAnswerAsyncActions.fetchAutoReply());
  }, [dispatch]);
  const updateAutoReply = useCallback(
    async (params: Partial<IUpdateAutoReplyParams>) => {
      try {
        await adminSettingAPI.updateAutoReply(params);
        return true;
      } catch (err) {
        console.log(err);
        return false;
      }
    },
    [dispatch]
  );
  return {
    ...questionAndAnswerState,
    updateFilter,
    fetchQuestionAndAnswer,
    fetchQuestionAndAnswerDetail,
    fetchQuestionAndAnswerDetailById,
    setIsLoading,
    addNewReponse,
    updateQuestionAndAnserDetail,
    fetchAutoReply,
    updateAutoReply,
  };
};

export default useQuestionAndAnswer;
