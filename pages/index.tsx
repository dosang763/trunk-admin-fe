import type { NextPage } from "next";
import useMenuManagement from "@/app/features/auth/hooks/useMenuManagement";
import { useEffect } from "react";
import { useRouter } from "next/router";
import AccessDenied from "@/app/components/commons/AccessDenied";
import classNames from "classnames";
import LoadingFullScreen from "@/app/components/LoadingFullScreen";
import PrivateRouter from "@/app/components/layouts/PrivateRouter";

const Home: NextPage = () => {
  const router = useRouter();
  const { pathnameForFirstLogin, isAccessPage, isLoadingMenu } = useMenuManagement();
  useEffect(() => {
    if (pathnameForFirstLogin) {
      router.push(pathnameForFirstLogin);
    }
  }, [isAccessPage, pathnameForFirstLogin]);

  return (
    <PrivateRouter>
      {isLoadingMenu === "fulfilled" && !pathnameForFirstLogin ? (
        <div
          className={classNames(
            "relative w-full min-h-screen font-primary",
            "flex justify-start items-stretch"
          )}
        >
          <AccessDenied />
        </div>
      ) : (
        <LoadingFullScreen />
      )}
    </PrivateRouter>
  );
};

export default Home;
