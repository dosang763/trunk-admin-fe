import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import NotificationsDetail from "../../../../app/components/NotificationsDetail";

const NotificationsDetails = () => {
  return (
    <Protector>
      <DefaultLayout title="Notifications Details" description="Notifications Details">
        <NotificationsDetail />
      </DefaultLayout>
    </Protector>
  );
};

export default NotificationsDetails;
