import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import PrivacyPolicyAddComponent from "@/app/features/customerService/privacy-policy/components/PrivacyPolicyAddComponent";
import { NextPage } from "next";

const PrivacyPolicyPublish: NextPage = () => {
  return (
    <DefaultLayout title="Registration" description="Privacy policy registration">
      <PrivacyPolicyAddComponent />
    </DefaultLayout>
  );
};

export default PrivacyPolicyPublish;
