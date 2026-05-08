import type { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import UserActivityTrackingComponent from "../../app/components/UserActivityTrackingComponent";
import { userActivityTracingActions } from "../../app/features/activityTracking/userTrackingSlice";
import { useAppDispatch } from "../../app/hooks/common";

const UserActivity: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    return () => {
      dispatch(userActivityTracingActions.resetState());
    };
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="User's Activity Tracking" description="User's Activity Tracking">
        <UserActivityTrackingComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default UserActivity;
