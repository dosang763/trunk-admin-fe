import AuthorPaymentDetailComponent from "@/app/components/AuthorPaymentDetailComponent";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import { NextPage } from "next";

const AuthorPaymentDetail: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Author Management - Payment Detail"
        description="Author Management - Payment Detail"
      >
        <AuthorPaymentDetailComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default AuthorPaymentDetail;
