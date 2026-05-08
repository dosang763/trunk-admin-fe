import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  TContentHistoryFilters,
  contentHistoryAsyncActions,
  contentHistoryActions,
  ESearchBy,
} from "./contentHistorySlice";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import contentHistoryAPI from "./contentHistoryAPI";

const useContentHistory = () => {
  const dispatch = useAppDispatch();
  const contentHistoryState = useAppSelector((state) => state.contentHistory);
  const { filters } = contentHistoryState;

  const updateFilter = useCallback(
    (fieldData: Partial<TContentHistoryFilters>) => {
      dispatch(
        contentHistoryActions.setContentHistoryFilter({
          ...filters,
          ...fieldData,
        })
      );
    },
    [dispatch, filters]
  );
  const onHandleSearch = useCallback((data: TContentHistoryFilters) => {
    const params = removeEmptyElementFromObj({
      ...data,
      searchBy: filters.searchBy,
    });
    dispatch(contentHistoryAsyncActions.fetchContentHistory(params));
  }, []);

  const fetchQuerySearch = useCallback(
    async (text: string) => {
      try {
        const params = removeEmptyElementFromObj({
          searchBy: filters.searchBy,
          search: text,
        });
        const res = await contentHistoryAPI.fetchContentHistory(params);
        const data = res.data.data;
        return {
          total: Number(data.data.length),
          data: data.data.map((item) => {
            switch (filters.searchBy) {
              case ESearchBy.TITLE:
                return item.content.title || null;
              case ESearchBy.STORY_AUTHOR:
                return item.content.author.name || null;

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
    [filters]
  );
  const onHandleChangePage = useCallback(
    (page: number) => {
      updateFilter({ page });
      onHandleSearch({ ...filters, page });
    },
    [filters, updateFilter, onHandleSearch]
  );
  const onHandleChangePerPage = useCallback(
    (limit: number) => {
      updateFilter({ limit, page: 1 });
      onHandleSearch({ ...filters, limit, page: 1 });
    },
    [filters, updateFilter, onHandleSearch]
  );
  return {
    ...contentHistoryState,
    updateFilter,
    onHandleSearch,
    fetchQuerySearch,
    onHandleChangePage,
    onHandleChangePerPage,
  };
};

export default useContentHistory;
