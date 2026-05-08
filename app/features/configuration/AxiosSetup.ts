import axios, { AxiosError } from "axios";
// import {
//   accessTokenStorage,
//   refreshTokenStorage,
// } from "@/stores/storageManager";
import _ from "lodash";
// import { useAuthStore } from "@/stores/authStore";
import { baseURL } from "@/app/constants/env";
// import authAPI from "../auth/authAPI";
import { accessTokenStorage, refreshTokenStorage } from "@/app/utils/storageManager";
import store from "@/app/store";
import { authActions } from "../auth/authSlice";
// let refreshingFn: ReturnType<typeof authAPI.refreshToken> | undefined = undefined;

let storeInstance: typeof store;
export const injectStore = (_store: typeof store) => {
  storeInstance = _store;
};
function isUnauthorizedError(error: AxiosError<unknown>) {
  return error.response?.status === 401 && !error.response.config.url?.includes("refresh-token");
}
const axiosInstance = axios.create({
  baseURL,
  withCredentials: false, // only set when using cookies to store information.
  headers: {
    "Content-Type": "application/json",
    // "Access-Control-Allow-Origin": "*",
    // "Access-Control-Allow-Credentials": "true",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = accessTokenStorage.get();
    const authHeader = `Bearer ${token}`;
    if (token) config.headers["Authorization"] = authHeader;

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    config.headers["Timezone"] = timezone;
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<unknown>) => {
    const originalConfig = _.clone(error?.config);
    if (!originalConfig) return;

    if (isUnauthorizedError(error)) {
      // try {
      //   const refreshToken = refreshTokenStorage.get();
      //   if (!refreshingFn && refreshToken) {
      //     refreshingFn = authAPI.refreshToken(refreshToken);
      //   }

      //   // originalConfig.sent = true;
      //   // const [newAccessToken, newRefreshToken] = await refreshingFn;
      //   const data = await refreshingFn;
      //   accessTokenStorage.set(newAccessToken);
      //   refreshTokenStorage.set(newRefreshToken);

      //   if (newAccessToken) {
      //     originalConfig.headers.set(
      //       "authorization",
      //       `Bearer ${newAccessToken}`
      //     );
      //     // retry original request
      //     try {
      //       return await axios.request(originalConfig);
      //     } catch (innerError) {
      //       logout();
      //       console.log("error inner", innerError);
      //       if (isUnauthorizedError(innerError as AxiosError<unknown>)) {
      //         throw innerError;
      //       }
      //       //  else {
      //       //   handleError(error);
      //       // }
      //     }
      //   }
      // } catch (error) {
      //   console.log("error refesh", error);
      //   logout();
      //   // redirect to /login and clear token
      // } finally {
      //   console.log("reset");
      //   refreshingFn = undefined;
      // }
      accessTokenStorage.delete();
      refreshTokenStorage.delete();
    }

    const isProtectedRoute = originalConfig.url?.includes("auth");
    if (isUnauthorizedError(error) && !isProtectedRoute) {
      logout();
    }

    return Promise.reject(error);
  }
);

const logout = () => {
  storeInstance.dispatch(authActions.logout());
  accessTokenStorage.delete();
  refreshTokenStorage.delete();
  delete axiosInstance.defaults.headers.common["Authorization"];

  if (typeof window !== "undefined") {
    window.location.href = "/login";
  } else {
    // redirect("/logout");
  }
};

export default axiosInstance;
