import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import NotificationIndividualRegistration from "../../../../app/components/NotificationIndividualRegistration";

const NotificationsRegistration: NextPage = () => {
  return (
    <DefaultLayout title="IndividualRegistration" description="IndividualRegistration">
      <NotificationIndividualRegistration />
    </DefaultLayout>
  );
};

export default NotificationsRegistration;
