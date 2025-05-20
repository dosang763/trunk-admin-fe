import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import PrivacyPolicyRegistrationComponent from "../../../../app/components/PrivacyPolicyRegistrationComponent";
import { useAppDispatch } from "../../../../app/hooks/common";
import { privacyPolicyActions } from "../../../../app/features/customerService/privacyPolicySlice";
import { useEffect } from "react";

const PrivacyPolicyRegistration: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(privacyPolicyActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Registration" description="Privacy policy registration">
        <PrivacyPolicyRegistrationComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default PrivacyPolicyRegistration;
