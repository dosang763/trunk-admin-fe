import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { LOCAL_STORAGE_KEYS } from "../app/classes/Storage";
import ToastMessage from "../app/components/commons/ToastMessage";
import AppContext, { IAppContext } from "../app/contexts/AppContext";
import { accessibilityActions } from "../app/features/accessibility/accessibilitySlice";
import { authActions } from "../app/features/auth/authSlice";
import { modalSliceActions } from "../app/features/modal/modal";
import { isRoute, routeActions } from "../app/features/route/routeSlice";
import { comicActions } from "@/app/features/content/comic/comicSlice";
import { useAppDispatch, useAppSelector, useModalQueue, useMouseClick } from "../app/hooks/common";
import store, { persistor } from "../app/store";
import { LangEN } from "../languages/LangEN";
import MLanguages, { TLanguage } from "../languages/languages";
import { PersistGate } from "redux-persist/integration/react";
import "../styles/globals.css";
import "cropperjs/dist/cropper.css";
import { injectStore } from "@/app/features/configuration/AxiosSetup";
import Head from "next/head";
import { SocketProvider } from "@/app/socket/SocketProvider";

injectStore(store);
function App({ children }: { children: React.ReactElement }) {
  const router = useRouter();
  const modalState = useAppSelector((state) => state.modal);
  const dispatch = useAppDispatch();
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
    const handleRouteChangeStart = (url: string) => {
      dispatch(modalSliceActions.clearAll());

      if (
        router.pathname.startsWith("/contents/comics-management") &&
        !url.startsWith("/contents/comics-management")
      ) {
        dispatch(comicActions.resetState());
      }
    };

    router.events.on("routeChangeStart", handleRouteChangeStart);

    return () => {
      router.events.off("routeChangeStart", handleRouteChangeStart);
    };
  }, [dispatch, router.events, router.pathname]);

  useEffect(() => {
    const { route } = router;
    if (!isRoute(route)) return;
    dispatch(routeActions.setRoute(route));
  }, [dispatch, router]);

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
    <>
      <Head>
        <meta name="viewport" content="width=1280, initial-scale=0.25, minimum-scale=0.25" />
      </Head>
      <Provider store={store}>
        <SocketProvider>
          <PersistGate loading={null} persistor={persistor}>
            <App>
              <Component {...pageProps} />
            </App>
          </PersistGate>
        </SocketProvider>
      </Provider>
    </>
  );
}

export default Root;
