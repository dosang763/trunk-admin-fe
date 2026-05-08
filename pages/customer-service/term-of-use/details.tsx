import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TermOfUseDetailsComponent from "@/app/features/customerService/term-of-use/components/TermOfUseDetailsComponent";
import { NextPage } from "next";

const TermOfUseDetails: NextPage = () => {
  return (
    <DefaultLayout title="TermOfUse Details" description="Term Of Use Details">
      <TermOfUseDetailsComponent />
    </DefaultLayout>
  );
};

export default TermOfUseDetails;
