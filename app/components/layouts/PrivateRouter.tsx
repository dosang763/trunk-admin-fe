import AccessDenied from "../commons/AccessDenied";
import LoadingFullScreen from "../LoadingFullScreen";
import useMenuManagement from "@/app/features/auth/hooks/useMenuManagement";
import useAuth from "@/app/features/auth/hooks/useAuth";
import { useEffect } from "react";
import { useAppDispatch } from "@/app/hooks/common";
import { mintingPolicyConfigurationAsyncActions } from "@/app/features/configuration/mintingPolicyConfigurationSlice";
import { adminQuestionAndAnswerAsyncActions } from "@/app/features/customerService/questionAndAnswerSlice";
import { menuManagementAsyncActions } from "@/app/features/admin/menuManagementSlice";
import { useRouter } from "next/router";
import { authActions } from "@/app/features/auth/authSlice";

interface PrivateRouterProps {
  children: React.ReactNode;
}
const PrivateRouter = ({ children }: PrivateRouterProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { token, user } = useAuth();
  const { menuAllowAdminAccess, isLoadingMenu, isAccessPage, pathnameForFirstLogin } =
    useMenuManagement();
  // useEffect(() => {
  //   if (!token) {
  //     dispatch(authActions.logout());
  //     router.push("/login");
  //     return;
  //   }
  // }, [dispatch, token]);

  useEffect(() => {
    if (user?.id && token) {
      dispatch(mintingPolicyConfigurationAsyncActions.fetchInformation());
      dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerStatistics());
    } else {
      dispatch(authActions.logout());
      router.push("/login");
    }
  }, [user, token]);

  useEffect(() => {
    if (user?.id && token && menuAllowAdminAccess && menuAllowAdminAccess.length === 0) {
      dispatch(menuManagementAsyncActions.fetchMenuAllowAdminAccess(`${user.id}`));
    }
  }, [user, token]);

  if (isLoadingMenu === "pending" || !token) {
    return <LoadingFullScreen />;
  }

  const isMenuLoaded = isLoadingMenu === "fulfilled";
  const isMenuRejected = isLoadingMenu === "rejected";
  const isNoMenu = menuAllowAdminAccess.length === 0;

  if (isMenuLoaded && !pathnameForFirstLogin) {
    return <AccessDenied />;
  }

  if ((isMenuLoaded || isMenuRejected) && (isNoMenu || !isAccessPage)) {
    return <AccessDenied />;
  }

  return <>{children}</>;
};

export default PrivateRouter;
