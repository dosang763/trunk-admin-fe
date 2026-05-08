import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import CookieSettingsDetailsComponent from "@/app/features/customerService/cookie-settings/components/CookieSettingsDetailsComponent";
import { NextPage } from "next";

const CookieSettingsDetails: NextPage = () => {
  return (
    <DefaultLayout title="Cookie Settings Details" description="Cookie settings Details">
      <CookieSettingsDetailsComponent />
    </DefaultLayout>
  );
};

export default CookieSettingsDetails;
