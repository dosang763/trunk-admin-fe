import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import FaqDetailComponent from "@/app/features/customerService/faq/components/FaqDetailComponent";

const FAQDetail: NextPage = () => {
  return (
    <DefaultLayout title="FAQ Detail" description="FAQ Detail">
      <FaqDetailComponent />
    </DefaultLayout>
  );
};

export default FAQDetail;
