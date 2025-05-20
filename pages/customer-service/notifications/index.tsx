import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import NotificationsComponent from "../../../app/components/Notifications";

const Notifications: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Notifications" description="Notifications">
        <NotificationsComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default Notifications;
