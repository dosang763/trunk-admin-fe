import { NextPage } from "next";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import RefOverallComponent from "../../app/components/RefOverallComponent";
import { useAppDispatch } from "../../app/hooks/common";
import { useEffect } from "react";
import { refOverallActions } from "../../app/features/refOverall/refOverallSlice";

const RefOverall: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(refOverallActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Referral Stats" description="Referral Stats">
        <RefOverallComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default RefOverall;
