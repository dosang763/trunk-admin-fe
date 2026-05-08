import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import PrivacyPolicyDetailsComponent from "@/app/features/customerService/privacy-policy/components/PrivacyPolicyDetailsComponent";
import { NextPage } from "next";

const PrivacyPolicyDetails: NextPage = () => {
  return (
    <DefaultLayout title="Privacy Policy Details" description="Privacy policy Details">
      <PrivacyPolicyDetailsComponent />
    </DefaultLayout>
  );
};

export default PrivacyPolicyDetails;
