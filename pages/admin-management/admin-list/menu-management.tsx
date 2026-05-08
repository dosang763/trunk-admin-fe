import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import MenuManagementComponent from "../../../app/components/MenuManagementComponent";
import { useAppDispatch } from "../../../app/hooks/common";
import { useEffect } from "react";
import { menuManagementActions } from "../../../app/features/admin/menuManagementSlice";
import useAuth from "@/app/features/auth/hooks/useAuth";

const MenuManagement: NextPage = () => {
  const dispatch = useAppDispatch();
  const { isSupperAdmin } = useAuth();

  useEffect(() => {
    dispatch(menuManagementActions.resetMenuManagement());
  }, [dispatch]);

  return (
    <DefaultLayout title="Menu Management" description="Menu Management">
      {isSupperAdmin && <MenuManagementComponent />}
    </DefaultLayout>
  );
};

export default MenuManagement;
