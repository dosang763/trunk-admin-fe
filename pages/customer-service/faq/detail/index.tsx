import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import FaqDetailComponent from "../../../../app/components/FaqDetailComponent";

const FAQDetail: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="FAQ Detail" description="FAQ Detail">
        <FaqDetailComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default FAQDetail;
