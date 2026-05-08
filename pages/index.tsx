import type { NextPage } from "next";
import useMenuManagement from "@/app/features/auth/hooks/useMenuManagement";
import { useEffect } from "react";
import { useRouter } from "next/router";
import LoadingFullScreen from "@/app/components/LoadingFullScreen";
import PrivateRouter from "@/app/components/layouts/PrivateRouter";

const Home: NextPage = () => {
  const router = useRouter();
  const { pathnameForFirstLogin, isAccessPage } = useMenuManagement();
  useEffect(() => {
    if (pathnameForFirstLogin) {
      router.push(pathnameForFirstLogin);
    }
  }, [isAccessPage, pathnameForFirstLogin]);

  return (
    <PrivateRouter>
      <LoadingFullScreen />
    </PrivateRouter>
  );
};

export default Home;
