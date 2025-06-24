import type { NextPage } from "next";
// import { useRouter } from "next/router";
// import { useEffect, useState } from "react";
import AdminOverStatisticsComponent from "../app/components/AdminOverStatisticsComponent";
// import NotAllowAccessWithSideBar from "../app/components/NotAllowAccessWithSideBar";
import DefaultLayout from "../app/components/layouts/DefaultLayout";
import Protector from "../app/components/layouts/Protector";
// import { useAppSelector } from "../app/hooks/common";
// import { findRouteAllowAccessForLogin } from "../app/utils/validate";
import ProtectedRoute from "@/app/components/layouts/PrivateRouter";
import { useAppSelector } from "@/app/hooks/common";
// import LoadingFullScreen from "../app/components/LoadingFullScreen";

const Home: NextPage = () => {
  const { user } = useAppSelector((state) => state.auth);

  console.log(user);

  // const router = useRouter();
  // const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  // const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  // useEffect(() => {
  //   const routeForLogin = findRouteAllowAccessForLogin(menuAllowAdminAccess);
  //   if (!routeForLogin) {
  //     setShowNotAllowAccessPage(true);
  //     return;
  //   }
  //   setShowNotAllowAccessPage(false);
  //   if (routeForLogin === "/") return;
  //   router.push(routeForLogin);
  // }, [router, menuAllowAdminAccess]);

  {
    /* <LoadingFullScreen /> */
  }
  return (
    <Protector>
      <ProtectedRoute>
        <DefaultLayout title="TOO3" description="TOO3 Admin Home Page">
          <AdminOverStatisticsComponent />
        </DefaultLayout>
      </ProtectedRoute>
      {/* {(() => {
        if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="TOO3" description="TOO3 Admin Home Page">
              <AdminOverStatisticsComponent />
            </DefaultLayout>
          );
        } else {
          return <NotAllowAccessWithSideBar />;
        }
      })()} */}
    </Protector>
  );
};

export default Home;
