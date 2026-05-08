import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import TransactionDetailsComponent from "../../app/components/TransactionDetailsComponent";
import { transDetailActions } from "../../app/features/transDetail/transDetailSlice";
import { useAppDispatch } from "../../app/hooks/common";

const Details: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(transDetailActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Detail Transaction" description="Detail Transaction">
        <TransactionDetailsComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default Details;
