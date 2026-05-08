import { useAppSelector } from "@/app/hooks/common";
import { STATUS } from "@/app/utils/enum";
import { useRouter } from "next/router";
import { useMemo } from "react";

const useMenuManagement = () => {
  const { pathname } = useRouter();
  const menuManagementState = useAppSelector((state) => state.menuManagement);

  const listAccessPage = useMemo(
    () =>
      menuManagementState.menuAllowAdminAccess
        .map((i) => i.children)
        .flatMap((i) => (i || []).map((item) => ({ ...item.menu, status: item.status }))),
    [menuManagementState.menuAllowAdminAccess]
  );
  const isAccessPage = useMemo(() => {
    if (pathname === "/") return true;
    return listAccessPage.find((i) => pathname.startsWith(i.route))?.status === STATUS.ACTIVE;
  }, [pathname, listAccessPage]);

  const pathnameForFirstLogin = useMemo(() => {
    const firstIndex = listAccessPage.findIndex((i) => i.status === STATUS.ACTIVE);
    return listAccessPage[firstIndex]?.route;
  }, [listAccessPage]);

  return {
    ...menuManagementState,
    isAccessPage,
    pathnameForFirstLogin,
    listAccessPage,
  };
};

export default useMenuManagement;
