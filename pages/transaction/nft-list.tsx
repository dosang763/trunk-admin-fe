import { NextPage } from "next";
import { useAppDispatch } from "../../app/hooks/common";
import { useEffect } from "react";
import { userActions } from "../../app/features/user/userSlice";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import TransactionNftComponent from "../../app/components/TransactionNftComponent";

const NftList: NextPage = () => {
  const distpatch = useAppDispatch();

  useEffect(() => {
    distpatch(userActions.resetNftHistoryFilter());
  }, [distpatch]);

  return (
    <Protector>
      <DefaultLayout title="Nft List" description="Nft List">
        <TransactionNftComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default NftList;
