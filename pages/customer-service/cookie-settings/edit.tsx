import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import CookieSettingsEditComponent from "@/app/features/customerService/cookie-settings/components/CookieSettingsEditComponent";
import { NextPage } from "next";

const CookieSettingsEdit: NextPage = () => {
  return (
    <DefaultLayout title="Registration" description="Cookie settings registration">
      <CookieSettingsEditComponent />
    </DefaultLayout>
  );
};

export default CookieSettingsEdit;
