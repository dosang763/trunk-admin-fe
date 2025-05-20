import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import TermOfUseComponent from "../../../app/components/TermOfUseComponent";
import { termOfUseActions } from "../../../app/features/customerService/termOfUseSlice";
import { useAppDispatch } from "../../../app/hooks/common";

const TermOfUse: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(termOfUseActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Term Of Use" description="Term Of Use">
        <TermOfUseComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default TermOfUse;
