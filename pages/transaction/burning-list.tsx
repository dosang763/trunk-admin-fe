import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import TransactionBurningComponent from "../../app/components/TransactionBurningComponent";
import { transBurnActions } from "../../app/features/transBurn/transBurnSlice";
import { useAppDispatch } from "../../app/hooks/common";

const BurningList: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(transBurnActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Burning List" description="Burning List">
        <TransactionBurningComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default BurningList;
