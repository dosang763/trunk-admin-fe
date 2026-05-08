import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import TermOfUseComponent from "@/app/features/customerService/term-of-use/components/TermOfUseComponent";

const TermOfUse: NextPage = () => {
  return (
    <DefaultLayout title="Term Of Use" description="Term Of Use">
      <TermOfUseComponent />
    </DefaultLayout>
  );
};

export default TermOfUse;
