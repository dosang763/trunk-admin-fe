import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  IFiltersFAQ,
  TDeleteOption,
  TFaqDetailRequest,
  TFaqOptionDetailParams,
  TFaqUpdateDetailParams,
} from "./faqAPI";
import { faqActions, faqAsyncActions } from "./faqSlice";
import { TFaqRequestOption } from "./faqAPI";
import { removeEmptyElementFromObj } from "@/app/utils/utils";

const useFAQ = () => {
  const dispatch = useAppDispatch();
  const faqState = useAppSelector((state) => state.faq);
  const { listFaq, bDeleting, loading, filters } = faqState;

  const setIsLoading = useCallback(
    (value: boolean) => {
      dispatch(faqActions.setLoading(value));
    },
    [dispatch]
  );
  const updateFilters = useCallback(
    (data: Partial<IFiltersFAQ>) => {
      dispatch(
        faqActions.setFilter({
          ...filters,
          ...data,
        })
      );
    },
    [dispatch, filters]
  );
  const fetchFaqList = useCallback(
    (params?: TFaqRequestOption) => {
      const paramsValue = removeEmptyElementFromObj({
        page: filters.page,
        limit: filters.limit,
        categoryId: filters.categoryId === -1 ? undefined : filters.categoryId,
        startDate: filters.fromTime,
        endDate: filters.toTime,
        search: filters.search,
        status: undefined,
        ...params,
      });
      return dispatch(faqAsyncActions.fetchPostList(paramsValue));
    },
    [dispatch, filters]
  );
  const fetchFaqDetail = useCallback(
    ({ id }: TFaqDetailRequest) => {
      return dispatch(faqAsyncActions.fetchFaqDetail({ id }));
    },
    [dispatch, filters]
  );
  const deleteMultiFaq = useCallback(
    ({ ids }: TDeleteOption) => {
      return dispatch(faqAsyncActions.deleteFaq({ ids }));
    },
    [dispatch, filters]
  );
  const updateFaqDetail = useCallback(
    (params: TFaqUpdateDetailParams) => {
      return dispatch(faqAsyncActions.updateFaqDetail(params));
    },
    [dispatch]
  );
  const createNewPost = useCallback(
    (params: TFaqOptionDetailParams) => {
      return dispatch(faqAsyncActions.createNewFaq(params));
    },
    [dispatch]
  );
  const resetFaqDetail = useCallback(() => {
    dispatch(faqActions.resetFaqDetail());
  }, [dispatch]);
  return {
    ...faqState,
    updateFilters,
    fetchFaqList,
    fetchFaqDetail,
    deleteMultiFaq,
    updateFaqDetail,
    createNewPost,
    setIsLoading,
    resetFaqDetail,
  };
};

export default useFAQ;
