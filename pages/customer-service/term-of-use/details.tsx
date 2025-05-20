import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import TermOfUseDetailsComponent from "../../../app/components/TermOfUseDetailsComponent";
import { termOfUseActions } from "../../../app/features/customerService/termOfUseSlice";
import { useAppDispatch } from "../../../app/hooks/common";

const TermOfUseDetails: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(termOfUseActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="TermOfUse Details" description="Term Of Use Details">
        <TermOfUseDetailsComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default TermOfUseDetails;
