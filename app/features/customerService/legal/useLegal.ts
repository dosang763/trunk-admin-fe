import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  TDeleteMultiLegalBody,
  TLegalDetailRequestById,
  TLegalFormBody,
  TLegalRequest,
  TLegalUpdateBody,
  TLegalUpdateStatus,
} from "../legal/type";
import legalAPI from "../legal/legalAPI";
import { legalActions, legalAsyncActions } from "../legal/legalSlice";

const useLegal = () => {
  const dispatch = useAppDispatch();
  const legalState = useAppSelector((state) => state.legal);
  const { legalFilter } = legalState;

  const setIsLoading = useCallback(
    (value: boolean) => {
      dispatch(legalActions.setLoading(value));
    },
    [dispatch]
  );
  const updateFilter = useCallback(
    (params: Partial<TLegalRequest>) => {
      dispatch(legalActions.setLegalFilter({ ...legalFilter, ...params }));
    },
    [legalFilter]
  );
  const fetchLegalList = useCallback(
    (params?: Partial<TLegalRequest>) => {
      setIsLoading(true);
      return dispatch(
        legalAsyncActions.fetchLegalList({
          limit: legalFilter.limit,
          page: legalFilter.page,
          status: legalFilter.status,
          search: legalFilter.search,
          type: legalFilter.type,
          ...params,
        })
      )
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch, setIsLoading, legalFilter]
  );
  const fetchLegalDetailById = useCallback(
    (params: TLegalDetailRequestById) => {
      setIsLoading(true);
      return dispatch(legalAsyncActions.fetchLegalDetailById(params))
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch, setIsLoading, legalFilter]
  );
  const addLegal = useCallback(async (body: TLegalFormBody) => {
    return legalAPI.addLegal(body);
  }, []);
  const updateLegal = useCallback(async (body: TLegalUpdateBody) => {
    return legalAPI.updateLegal(body);
  }, []);
  const updateStatusLegal = useCallback(async (body: TLegalUpdateStatus) => {
    setIsLoading(true);
    return legalAPI.updateStatusLegal(body).finally(() => setIsLoading(false));
  }, []);
  const deleteMultiLegal = useCallback(async (body: TDeleteMultiLegalBody) => {
    return legalAPI.deleteMultiLegal(body);
  }, []);
  const resetState = useCallback(() => {
    dispatch(legalActions.resetState());
  }, [dispatch]);
  return {
    ...legalState,
    fetchLegalList,
    fetchLegalDetailById,
    addLegal,
    updateLegal,
    updateStatusLegal,
    deleteMultiLegal,
    setIsLoading,
    resetState,
    updateFilter,
  };
};

export default useLegal;
