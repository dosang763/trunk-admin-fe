import { useAppSelector } from "@/app/hooks/common";
import useUser from "../../user/useUser";
import { useCallback } from "react";
import { TUserListOption } from "../../user/userAPI";

const useDeleteAccount = () => {
  const deleteAccountState = useAppSelector((state) => state.deleteAccount);
  const userState = useUser();

  const { fetchUserList } = userState;

  const fetchUserListByDeleteAccount = useCallback(
    (params?: Partial<TUserListOption>) => {
      fetchUserList({
        dateFieldFilter: "deletedAt",
        userType: "deleted",
        inputFieldFilter: "id",
        ...params,
      });
    },
    [fetchUserList]
  );
  return { ...deleteAccountState, ...userState, fetchUserListByDeleteAccount };
};

export default useDeleteAccount;
