import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import DeleteAccountsComponent from "@/app/features/customerService/delete-account/components/DeleteAccountsComponent";

const DeleteAccount: NextPage = () => {
  return (
    <DefaultLayout title="Delete Account" description="Delete Account">
      <DeleteAccountsComponent />
    </DefaultLayout>
  );
};

export default DeleteAccount;
