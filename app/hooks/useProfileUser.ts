import { useLayoutEffect, useState } from "react";
import { TUser } from "../features/auth/authSlice";
import { useAppSelector } from "./common";

export const useProfileUser = (): Partial<TUser> => {
  const [profileUser, setProfileUser] = useState<Partial<TUser>>({});
  const { user } = useAppSelector((state) => state.auth);

  useLayoutEffect(() => {
    if (user) {
      return setProfileUser(user);
    }

    setProfileUser({});
  }, [user]);

  // useLayoutEffect(() => {
  //   (async () => {
  //     if (token) {
  //       await dispatch(authAsyncActions.fetchProfile(undefined));
  //       await dispatch(claimRequestsAsyncActions.countClaimRequest(undefined));
  //       return;
  //     }
  //   })();
  // }, [token, dispatch]);

  return profileUser;
};
