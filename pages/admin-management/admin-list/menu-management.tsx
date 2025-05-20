import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import MenuManagementComponent from "../../../app/components/MenuManagementComponent";
import { useAppDispatch, useAppSelector } from "../../../app/hooks/common";
import { useEffect } from "react";
import { menuManagementActions } from "../../../app/features/admin/menuManagementSlice";

const MenuManagement: NextPage = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(menuManagementActions.resetMenuManagement());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Menu Management" description="Menu Management">
        {!Number(user?.role) && <MenuManagementComponent />}
      </DefaultLayout>
    </Protector>
  );
};

export default MenuManagement;
