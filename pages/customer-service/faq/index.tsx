import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import FAQComponent from "../../../app/components/FaqComponent";

const FAQ: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="FAQ" description="FAQ">
        <FAQComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default FAQ;
