import { useLayoutEffect, useState } from "react";
import { authAsyncActions, TUser } from "../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "./common";
import { claimRequestsAsyncActions } from "../features/claim/claimSlice";

export const useProfileUser = (): Partial<TUser> => {
  const dispatch = useAppDispatch();

  const [profileUser, setProfileUser] = useState<Partial<TUser>>({});
  const { token, user } = useAppSelector((state) => state.auth);

  useLayoutEffect(() => {
    if (user) {
      return setProfileUser(user);
    }

    setProfileUser({});
  }, [user]);

  useLayoutEffect(() => {
    (async () => {
      if (token) {
        await dispatch(authAsyncActions.fetchProfile(undefined));
        await dispatch(claimRequestsAsyncActions.countClaimRequest(undefined));
        return;
      }
    })();
  }, [token, dispatch]);

  return profileUser;
};
