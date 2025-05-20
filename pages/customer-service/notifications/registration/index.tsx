import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import NotificationRegistration from "../../../../app/components/NotificationRegistration";

const NotificationsRegistration: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="NotificationsRegristration" description="NotificationsRegristration">
        <NotificationRegistration />
      </DefaultLayout>
    </Protector>
  );
};

export default NotificationsRegistration;
