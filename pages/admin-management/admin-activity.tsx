import type { NextPage } from "next";
import { useEffect } from "react";
import AdminActivityTrackingComponent from "../../app/components/AdminActivityTrackingComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { userActivityTracingActions } from "../../app/features/activityTracking/userTrackingSlice";
import { useAppDispatch } from "../../app/hooks/common";

const AdminActivity: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    return () => {
      dispatch(userActivityTracingActions.resetState());
    };
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="User's Activity Tracking" description="User's Activity Tracking">
        <AdminActivityTrackingComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default AdminActivity;
