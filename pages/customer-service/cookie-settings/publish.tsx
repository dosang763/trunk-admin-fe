import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import CookieSettingsAddComponent from "@/app/features/customerService/cookie-settings/components/CookieSettingsAddComponent";
import { NextPage } from "next";

const CookieSettingsPublish: NextPage = () => {
  return (
    <DefaultLayout title="Registration" description="Cookie settings registration">
      <CookieSettingsAddComponent />
    </DefaultLayout>
  );
};

export default CookieSettingsPublish;
