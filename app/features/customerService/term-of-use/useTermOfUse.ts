import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import {
  TDeleteMultiLegalBody,
  TLegalDetailRequestById,
  TLegalFormBody,
  TLegalRequest,
  TLegalUpdateBody,
  TLegalUpdateStatus,
} from "./type";
import legalAPI from "./legalAPI";
import { LEGAL_TYPE } from "@/app/utils/enum";
import { legalActions, legalAsyncActions } from "./legalSlice";

const useTermOfUse = () => {
  const dispatch = useAppDispatch();
  const termOfUseState = useAppSelector((state) => state.legal);
  const { legalFilter } = termOfUseState;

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
  const fetchTermOfUseList = useCallback(
    (params?: Partial<TLegalRequest>) => {
      setIsLoading(true);
      return dispatch(
        legalAsyncActions.fetchLegalList({
          limit: legalFilter.limit,
          page: legalFilter.page,
          status: legalFilter.status,
          type: legalFilter.type,
          search: legalFilter.search,
          ...params,
        })
      )
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch, setIsLoading, legalFilter]
  );
  const fetchTermOfUseDetailById = useCallback(
    (params: TLegalDetailRequestById) => {
      setIsLoading(true);
      return dispatch(legalAsyncActions.fetchLegalDetailById(params))
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch, setIsLoading, legalFilter]
  );
  const addTermOfUse = useCallback(async (body: Omit<TLegalFormBody, "type">) => {
    return legalAPI.addLegal({
      ...body,
      type: LEGAL_TYPE.TERM_OF_USE,
    });
  }, []);
  const updateTermOfUse = useCallback(async (body: Omit<TLegalUpdateBody, "type">) => {
    return legalAPI.updateLegal({
      ...body,
      type: LEGAL_TYPE.TERM_OF_USE,
    });
  }, []);
  const updateStatusTermOfUse = useCallback(async (body: TLegalUpdateStatus) => {
    setIsLoading(true);
    return legalAPI.updateStatusLegal(body).finally(() => setIsLoading(false));
  }, []);
  const deleteMultiTermOfUse = useCallback(async (body: TDeleteMultiLegalBody) => {
    return legalAPI.deleteMultiLegal(body);
  }, []);
  const resetState = useCallback(() => {
    dispatch(legalActions.resetState());
  }, [dispatch]);
  return {
    ...termOfUseState,
    fetchTermOfUseList,
    fetchTermOfUseDetailById,
    addTermOfUse,
    updateTermOfUse,
    updateStatusTermOfUse,
    deleteMultiTermOfUse,
    setIsLoading,
    resetState,
    updateFilter,
  };
};

export default useTermOfUse;
