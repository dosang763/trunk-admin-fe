import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import PrivacyPolicyComponent from "../../../app/components/PrivacyPolicyComponent";
import { useAppDispatch } from "../../../app/hooks/common";
import { privacyPolicyActions } from "../../../app/features/customerService/privacyPolicySlice";
import { useEffect } from "react";

const PrivacyPolicy: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(privacyPolicyActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Privacy Policy" description="Privacy Policy">
        <PrivacyPolicyComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default PrivacyPolicy;
