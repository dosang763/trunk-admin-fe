import LanguageManagement from "@/app/components/languageManagement";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";

const LanguageManagementPage = () => {
  return (
    <DefaultLayout title="Menu Setting" description="TOO3 Admin Home Page">
      <LanguageManagement />
    </DefaultLayout>
  );
};

export default LanguageManagementPage;
