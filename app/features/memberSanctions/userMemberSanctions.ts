import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { useCallback } from "react";
import { memberSanctionsActions, memberSanctionsAsyncActions } from "./memberSanctionsSlice";

const userMemberSanctions = () => {
  const dispatch = useAppDispatch();
  const memberSanctionsState = useAppSelector((state) => state.memberSanctions);
  const { filters, memberSanctions, loading } = memberSanctionsState;

  const setIsLoading = useCallback(
    (value: boolean) => {
      dispatch(memberSanctionsActions.handleSetLoading(value));
    },
    [dispatch]
  );

  const fetchSanctionedUsers = useCallback(
    (email: string) => {
      setIsLoading(true);
      dispatch(
        memberSanctionsAsyncActions.getSanctionedUsers({
          emailLike: email,
          page: filters.page,
          limit: filters.size,
        })
      )
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [filters, dispatch, setIsLoading]
  );

  return {
    ...memberSanctionsState,
    memberSanctions,
    memberSanctionsFilters: filters,
    loadingMemberSanctions: loading,
    fetchSanctionedUsers,
  };
};

export default userMemberSanctions;
