import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import LoadingFullScreen from "../LoadingFullScreen";
import { findRouteAllowAccessForLogin } from "@/app/utils/validate";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import NotAllowAccessWithSideBar from "../NotAllowAccessWithSideBar";
import { useAllowAdminAccess } from "@/app/hooks/useAllowAdminAccess";
// import { authActions } from "@/app/features/auth/authSlice";

interface PrivateRouterProps {
  children: React.ReactNode;
}
const PrivateRouter = ({ children }: PrivateRouterProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const { token } = useAppSelector((state) => state.auth);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);
  const bAllowAdminAccess = useAllowAdminAccess();

  // useEffect(() => {
  //   if (!token) {
  //     dispatch(authActions.logout());
  //     router.push("/login");
  //     return;
  //   }
  // }, [dispatch, token]);

  useEffect(() => {
    const routeForLogin = findRouteAllowAccessForLogin(menuAllowAdminAccess);

    if (!routeForLogin) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    if (routeForLogin === "/") return;
    router.push(routeForLogin);
  }, [router, menuAllowAdminAccess]);

  if (menuAllowAdminAccess.length === 0) return <LoadingFullScreen />;

  return <>{children}</>;
  return (
    <>{!bShowNotAllowAccessPage && bAllowAdminAccess ? children : <NotAllowAccessWithSideBar />}</>
  );

  // return ( {(() => {
  //    if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
  //       return (
  //         <DefaultLayout title="System Configuration" description="TOO3 Admin Home Page">
  //           <div className="grid grid-cols-none grid-rows-[120px_1fr] h-full pb-7">
  //             {tab && (
  //               <SystemHeader
  //                 tab={tab}
  //                 onSetTab={(tab) => {
  //                   setTab(tab as TSystemConfigurationTab);
  //                 }}
  //                 tabOptions={tabSystemOptions}
  //                 pageTitle="System Configuration"
  //               />
  //             )}
  //             <div className="px-9">
  //               {bAllowAdminAccess ? renderContent() : <NotAllowAccess />}
  //             </div>
  //           </div>
  //         </DefaultLayout>
  //       );
  //     } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
  //       return <NotAllowAccess />;
  //     }
  //   })()} );
};

export default PrivateRouter;
