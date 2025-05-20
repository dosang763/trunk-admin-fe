import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import TermOfUseRegistrationComponent from "../../../app/components/TermOfUseRegistrationComponent";
import { termOfUseActions } from "../../../app/features/customerService/termOfUseSlice";
import { useAppDispatch } from "../../../app/hooks/common";

const TermOfUseRegistration: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(termOfUseActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Term Of Use" description="Term Of Use">
        <TermOfUseRegistrationComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default TermOfUseRegistration;
