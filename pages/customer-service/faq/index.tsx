import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import FAQComponent from "@/app/features/customerService/faq/components/FaqComponent";

const FAQ: NextPage = () => {
  return (
    <DefaultLayout title="FAQ" description="FAQ">
      <FAQComponent />
    </DefaultLayout>
  );
};

export default FAQ;
