import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import SubscriptionManagement from "@/app/features/SubscriptionManagement";

const SubscriptionManagementPage = () => {
  return (
    <DefaultLayout
      title="Admin > System Configuration > Subscription"
      description="TOO3 Admin Home Page"
    >
      <SubscriptionManagement />
    </DefaultLayout>
  );
};

export default SubscriptionManagementPage;
