import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import NotificationRegistration from "@/app/features/customerService/notifications/components/NotificationRegistration";

const NotificationsRegistration: NextPage = () => {
  return (
    <DefaultLayout title="NotificationsRegristration" description="NotificationsRegristration">
      <NotificationRegistration />
    </DefaultLayout>
  );
};

export default NotificationsRegistration;
