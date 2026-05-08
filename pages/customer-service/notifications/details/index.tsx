import NotificationsDetail from "@/app/features/customerService/notifications/components/NotificationsDetail";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";

const NotificationsDetails = () => {
  return (
    <DefaultLayout title="Notifications Details" description="Notifications Details">
      <NotificationsDetail />
    </DefaultLayout>
  );
};

export default NotificationsDetails;
