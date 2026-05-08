import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TermOfUseAddComponent from "@/app/features/customerService/term-of-use/components/TermOfUseAddComponent";
import { NextPage } from "next";

const TermOfUseRegistration: NextPage = () => {
  return (
    <DefaultLayout title="Term Of Use" description="Term Of Use">
      <TermOfUseAddComponent />
    </DefaultLayout>
  );
};

export default TermOfUseRegistration;
