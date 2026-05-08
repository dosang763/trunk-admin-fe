import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import TransactionMintingComponent from "../../app/components/TransactionMintingComponent";
import { transMintActions } from "../../app/features/transMint/transMintSlice";
import { useAppDispatch } from "../../app/hooks/common";

const MintingList: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(transMintActions.resetState());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Minting List" description="Minting List">
        <TransactionMintingComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default MintingList;
