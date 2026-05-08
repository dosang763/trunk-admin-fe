import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { LOCAL_STORAGE_KEYS } from "../classes/Storage";
import { authActions, authAsyncActions } from "../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "./common";
import { claimRequestsAsyncActions } from "../features/claim/claimSlice";
import { modalSliceActions } from "../features/modal/modal";
import { TRoute } from "../features/route/routeSlice";

export const useAuthentication = (): boolean => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [bAuthenticated, setAuthenticated] = useState<boolean>(false);
  const authState = useAppSelector((state) => state.auth);
  const checkingTokenTimer = useRef<NodeJS.Timer>();

  useEffect(() => {
    checkingTokenTimer.current && clearInterval(checkingTokenTimer.current);
    if (!authState.token || authState.bAccessTokenExpired) return;
    checkingTokenTimer.current = setInterval(async () => {
      await dispatch(authAsyncActions.fetchProfile({}));
      await dispatch(claimRequestsAsyncActions.countClaimRequest({}));
    }, 10 * 1000);
    return () => {
      checkingTokenTimer.current && clearInterval(checkingTokenTimer.current);
    };
  }, [authState.token, authState.bAccessTokenExpired, dispatch]);

  useEffect(() => {
    if (authState.token) {
      setAuthenticated(true);
      return;
    }

    if (window.localStorage.getItem(LOCAL_STORAGE_KEYS.accessToken)) {
      setAuthenticated(true);
      return;
    }

    setAuthenticated(false);
    dispatch(modalSliceActions.clearAll());

    const { asPath } = router;
    if (
      asPath &&
      (asPath.includes("customer-service/question-answer/details") ||
        asPath.includes("/claim-requests"))
    )
      dispatch(authActions.setPreviousRoute(asPath as TRoute));
    else dispatch(authActions.clearPreviousRoute());

    // router.push("/login");
  }, [dispatch, authState, authState.token, router]);

  return bAuthenticated;
};
