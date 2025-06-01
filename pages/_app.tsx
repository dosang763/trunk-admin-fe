import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { LOCAL_STORAGE_KEYS } from "../app/classes/Storage";
import ToastMessage from "../app/components/commons/ToastMessage";
import AppContext, { IAppContext } from "../app/contexts/AppContext";
import { accessibilityActions } from "../app/features/accessibility/accessibilitySlice";
import { authActions } from "../app/features/auth/authSlice";
import { mintingPolicyConfigurationAsyncActions } from "../app/features/configuration/mintingPolicyConfigurationSlice";
import { adminQuestionAndAnswerAsyncActions } from "../app/features/customerService/questionAndAnswerSlice";
import { modalSliceActions } from "../app/features/modal/modal";
import { isRoute, routeActions } from "../app/features/route/routeSlice";
import { useAppDispatch, useAppSelector, useModalQueue, useMouseClick } from "../app/hooks/common";
import store, { persistor } from "../app/store";
import { LangEN } from "../languages/LangEN";
import MLanguages, { TLanguage } from "../languages/languages";
import "../styles/globals.css";
import { menuManagementAsyncActions } from "../app/features/admin/menuManagementSlice";
import { PersistGate } from "redux-persist/integration/react";

function App({ children }: { children: React.ReactElement }) {
  const router = useRouter();
  const modalState = useAppSelector((state) => state.modal);
  const { token } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const publicRoute = ["/login", "/forgot-password", "/reset-password"];
  const pathname = router.pathname;
  // App context
  const [langSelected, setLangSelected] = useState<TLanguage>("en");

  const appContextValue: IAppContext = {
    state: {
      lang: MLanguages.get(langSelected) || LangEN,
      langSelected,
    },
    setLangSelected,
  };

  const modalQueue = useModalQueue(modalState.queue);

  useMouseClick(() => {
    // Close all Menu
    dispatch(accessibilityActions.turnOffAllMenu());
  });

  useEffect(() => {
    router.events.on("routeChangeStart", () => {
      dispatch(modalSliceActions.clearAll());
    });
  }, [dispatch, router.events]);

  useEffect(() => {
    const { route } = router;
    if (!isRoute(route)) return;
    dispatch(routeActions.setRoute(route));
  }, [dispatch, router]);

  useEffect(() => {
    if (!publicRoute.includes(pathname)) {
      dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation());
      dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerStatistics());
      dispatch(menuManagementAsyncActions.fetchMenuAllowAdminAccess());
    }
  }, [dispatch, pathname]);

  useEffect(() => {
    // get old token from local storage
    const oldToken = window.localStorage.getItem(LOCAL_STORAGE_KEYS.accessToken);
    const oldRefreshToken = window.localStorage.getItem(LOCAL_STORAGE_KEYS.refreshToken);
    dispatch(authActions.setToken(oldToken || undefined));
    dispatch(authActions.setRefreshToken(oldRefreshToken || undefined));
  }, [dispatch]);

  return (
    <AppContext.Provider value={appContextValue}>
      {modalQueue}
      {children}
      <ToastMessage />
    </AppContext.Provider>
  );
}

function Root({ Component, pageProps }: AppProps) {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App>
          <Component {...pageProps} />
        </App>
      </PersistGate>
    </Provider>
  );
}

export default Root;
