import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { IMemberListFilterParams, userActions, userAsyncActions } from "./userSlice";
import { useCallback, useState } from "react";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import { TUserListOption } from "./userAPI";

const useUser = () => {
  const dispatch = useAppDispatch();
  const userState = useAppSelector((state) => state.user);
  const { memberListFilter } = userState;
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const updateMemberListFilter = useCallback(
    (params: Partial<IMemberListFilterParams>) => {
      dispatch(userActions.setMemberListFilter({ ...memberListFilter, ...params }));
    },
    [dispatch, memberListFilter]
  );
  const fetchUserList = useCallback(
    (params?: Partial<TUserListOption>) => {
      const paramsValue = removeEmptyElementFromObj({
        userType: memberListFilter?.user === "all" ? "" : memberListFilter?.user,
        platform: memberListFilter?.platform === "all" ? "" : memberListFilter?.platform,
        dateFieldFilter: memberListFilter?.date_type === "all" ? "" : memberListFilter?.date_type,
        dateFieldFilterStart: memberListFilter?.fromDate,
        dateFieldFilterEnd: memberListFilter?.toDate,
        search: memberListFilter?.searchBy !== "email" ? memberListFilter?.search : "",
        email: memberListFilter?.searchBy === "email" ? memberListFilter?.search : "",
        page: memberListFilter?.page,
        limit: memberListFilter?.size,
        ...params,
      });
      setIsLoading(true);
      dispatch(userAsyncActions.getMemberList(paramsValue))
        .unwrap()
        .finally(() => setIsLoading(false));
    },
    [dispatch, memberListFilter]
  );
  const resetMemberListFilter = useCallback(() => {
    dispatch(userActions.resetMemberListFilter());
  }, [dispatch]);
  return {
    ...userState,
    isLoading,
    setIsLoading,
    updateMemberListFilter,
    fetchUserList,
    resetMemberListFilter,
  };
};

export default useUser;
