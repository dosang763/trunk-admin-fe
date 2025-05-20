import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import DeleteAccountsComponent from "../../../app/components/DeleteAccountsComponent";

const DeleteAccount: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Delete Account" description="Delete Account">
        <DeleteAccountsComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default DeleteAccount;
