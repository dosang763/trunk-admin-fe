import { NextPage } from "next";
import { useEffect } from "react";
import TransactionWalletComponent from "../../app/components/TransactionWalletComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { transactionWalletActions } from "../../app/features/transactionWallet/transactionWalletSlice";
import { useAppDispatch } from "../../app/hooks/common";

const WalletList: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(transactionWalletActions.resetState());
  });

  return (
    <Protector>
      <DefaultLayout title="Wallet List" description="Wallet List">
        <TransactionWalletComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default WalletList;
