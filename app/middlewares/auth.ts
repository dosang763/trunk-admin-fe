import axios from "axios";
import moment from "moment";
import { Middleware, MiddlewareAPI } from "redux";
import { authActions, authAsyncActions } from "../features/auth/authSlice";
import { modalSliceActions } from "../features/modal/modal";
import { userActions } from "../features/user/userSlice";
import { TAppDispatch, TRootState } from "../store";

export const authMiddleware: Middleware =
  (store: MiddlewareAPI<TAppDispatch, TRootState>) => (next) => async (action) => {
    switch (action.type) {
      case authAsyncActions.login.fulfilled.type: {
        store.dispatch(
          userActions.setUserFilter({
            from: moment().format("YYYY-MM-DD"),
            to: moment().format("YYYY-MM-DD"),
            sortBy: "RTEarned",
            direction: "DESC",
            page: 1,
            size: 10,
          }),
        );
        store.dispatch(
          userActions.setStatisticFilter({
            from: moment().format("YYYY-MM-DD"),
            to: moment().format("YYYY-MM-DD"),
          }),
        );
        return next(action);
      }

      case authAsyncActions.login.pending.type:
      case authAsyncActions.login.rejected.type: {
        return next(action);
      }
      case authActions.logout.type: {
        store.dispatch(modalSliceActions.resetQueue());
        return next(action);
      }

      default: {
        axios.interceptors.request.use((config) => {
          const token = localStorage.getItem("accessToken");
          const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          // const timezone = "Asia/Saigon";

          if (
            process.env.NEXT_PUBLIC_IMAGE_SERVER_S3 &&
            !config.url?.includes(process.env.NEXT_PUBLIC_IMAGE_SERVER_S3)
          ) {
            if (token) {
              const accessToken = `Bearer ${localStorage.getItem("accessToken")}`;
              if (config.headers) {
                config.headers.Authorization = accessToken;
                config.headers.timezone = timezone;
              }
            }
          }

          return config;
        });

        if (
          action.payload?.error &&
          action.payload.error.status === 401 &&
          !store.getState().auth.bAdminAct
        ) {
          store.dispatch(authActions.logout());
          return;
        }

        return next(action);
      }
    }
  };
