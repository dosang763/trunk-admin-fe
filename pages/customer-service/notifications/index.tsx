import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import NotificationsComponent from "@/app/features/customerService/notifications/components/Notifications";

const Notifications: NextPage = () => {
  return (
    <DefaultLayout title="Notifications" description="Notifications">
      <NotificationsComponent />
    </DefaultLayout>
  );
};

export default Notifications;
