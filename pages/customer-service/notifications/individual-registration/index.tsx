import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import NotificationIndividualRegistration from "../../../../app/components/NotificationIndividualRegistration";

const NotificationsRegistration: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="IndividualRegistration" description="IndividualRegistration">
        <NotificationIndividualRegistration />
      </DefaultLayout>
    </Protector>
  );
};

export default NotificationsRegistration;
