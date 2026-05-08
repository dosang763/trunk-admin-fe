import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import PrivacyPolicyComponent from "@/app/features/customerService/privacy-policy/components/PrivacyPolicyComponent";
import { NextPage } from "next";

const PrivacyPolicy: NextPage = () => {
  return (
    <DefaultLayout title="Privacy Policy" description="Privacy Policy">
      <PrivacyPolicyComponent />
    </DefaultLayout>
  );
};

export default PrivacyPolicy;
