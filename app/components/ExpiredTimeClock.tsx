import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { LOCAL_STORAGE_KEYS } from "../classes/Storage";
import { TIME_START_CHECK_EXPIRED } from "../constants/constant";
import { authActions, authAsyncActions } from "../features/auth/authSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formaSecondToMinute } from "../utils/date";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";

function ExpiredTimeClock() {
  const dispatch = useAppDispatch();
  const { token, bAdminAct, bFiveMinutesLeft, refreshToken, bLoadingRefreshToken, user } =
    useAppSelector((state) => state.auth);
  const [expiredTime, setExpiredTime] = useState<string | undefined>();

  const decodeTime = useCallback(() => {
    if (!token || !user?.exp) return;
    return user.exp - Date.now() / 1000;
  }, [token]);

  const convertRemainingTime = useCallback(() => {
    const remainingTime = decodeTime();
    if (!remainingTime) return setExpiredTime("");
    const time = formaSecondToMinute(remainingTime);
    setExpiredTime(time);
  }, [decodeTime]);

  const handleExpiredToken = useCallback(async () => {
    if (!refreshToken) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Refresh token invalid",
          type: "danger",
        })
      );
      dispatch(modalSliceActions.shiftFromQueue());
      return;
    }
    await dispatch(authAsyncActions.refreshToken(refreshToken));
  }, [dispatch, refreshToken]);

  const logoutWhenExpiredTime = useCallback(async () => {
    // if (!bAdminAct) {
    //   dispatch(authActions.logout());
    // } else {
    //   dispatch(authActions.setAccessTokenExpired(true));
    //   await handleExpiredToken();
    // }
    dispatch(authActions.logout());
  }, [dispatch]);

  const checkAdminAct = useCallback(() => {
    dispatch(authActions.checkAdminAct(true));
  }, [dispatch]);

  useLayoutEffect(() => {
    convertRemainingTime();
  }, [convertRemainingTime]);

  useEffect(() => {
    //Each second update remaining time
    const intervalTime = setInterval(convertRemainingTime, 1000);

    return () => {
      clearInterval(intervalTime);
    };
  }, [convertRemainingTime]);

  useEffect(() => {
    // When remaining time = 0 => logout
    const remainingTime = decodeTime();
    if (isNaN(Number(remainingTime))) return;
    if (!remainingTime) return;
    const setTimeOutLogout = setTimeout(logoutWhenExpiredTime, remainingTime * 1000);

    return () => {
      clearTimeout(setTimeOutLogout);
    };
  }, [decodeTime, logoutWhenExpiredTime]);

  useEffect(() => {
    const remainingTime = decodeTime();
    if (
      !remainingTime ||
      isNaN(Number(remainingTime)) ||
      !(
        Number(remainingTime.toFixed()) === TIME_START_CHECK_EXPIRED ||
        (Number(remainingTime.toFixed()) < TIME_START_CHECK_EXPIRED && !bFiveMinutesLeft)
      )
    )
      return;
    dispatch(authActions.checkAdminAct(false));
    dispatch(authActions.checkFiveMinutesLeft(true));
  }, [dispatch, expiredTime]);

  useEffect(() => {
    if (bFiveMinutesLeft) {
      window.addEventListener("focus", checkAdminAct, false);
      ["mousemove", "click", "keypress"].forEach((ev) => {
        document.addEventListener(ev, checkAdminAct, false);
      });
    }
    return () => {
      window.removeEventListener("focus", checkAdminAct, false);
      ["mousemove", "click", "keypress"].forEach((ev) => {
        document.removeEventListener(ev, checkAdminAct, false);
      });
    };
  }, [bFiveMinutesLeft]);

  useEffect(() => {
    const expiredStorage = localStorage.getItem(LOCAL_STORAGE_KEYS.expired);
    if (!expiredStorage) return;
    dispatch(authActions.logout());
  }, [dispatch]);

  useEffect(() => {
    switch (bLoadingRefreshToken) {
      case "fulfilled":
        dispatch(authActions.setLoadingRefreshToken());
        break;
      case "rejected":
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Login failed",
            description: "Refresh token expired, please login again",
            type: "danger",
          })
        );
        dispatch(authActions.setLoadingRefreshToken());
        break;
      default:
        break;
    }
  }, [dispatch, bLoadingRefreshToken]);

  return <div>{<div className="text-xs text-white/50">{expiredTime}</div>}</div>;
}

export default ExpiredTimeClock;
