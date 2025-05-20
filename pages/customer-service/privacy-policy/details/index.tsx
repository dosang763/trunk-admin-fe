import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import PrivacyPolicyDetailsComponent from "../../../../app/components/PrivacyPolicyDetailsComponent";
import { useAppDispatch } from "../../../../app/hooks/common";
import { privacyPolicyActions } from "../../../../app/features/customerService/privacyPolicySlice";
import { useEffect } from "react";

const PrivacyPolicyDetails: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(privacyPolicyActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Privacy Policy Details" description="Privacy policy Details">
        <PrivacyPolicyDetailsComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default PrivacyPolicyDetails;
