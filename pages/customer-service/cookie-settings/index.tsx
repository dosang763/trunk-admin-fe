import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import CookieSettingsComponent from "@/app/features/customerService/cookie-settings/components/CookieSettingsComponent";
import { NextPage } from "next";

const CookieSettings: NextPage = () => {
  return (
    <DefaultLayout title="Cookie Settings" description="Cookie Settings">
      <CookieSettingsComponent />
    </DefaultLayout>
  );
};

export default CookieSettings;
