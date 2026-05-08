import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import PrivacyPolicyEditComponent from "@/app/features/customerService/privacy-policy/components/PrivacyPolicyEditComponent";
import { NextPage } from "next";

const PrivacyPolicyEdit: NextPage = () => {
  return (
    <DefaultLayout title="Registration" description="Privacy policy registration">
      <PrivacyPolicyEditComponent />
    </DefaultLayout>
  );
};

export default PrivacyPolicyEdit;
