import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import TransactionSwapComponent from "../../app/components/TransactionSwapComponent";
import { swapRequestActions } from "../../app/features/swap/swapSlice";
import { useAppDispatch } from "../../app/hooks/common";

const SwapList: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(swapRequestActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Swap List" description="Swap List">
        <TransactionSwapComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default SwapList;
