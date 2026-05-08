import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TermOfUseEditComponent from "@/app/features/customerService/term-of-use/components/TermOfUseEditComponent";
import { NextPage } from "next";

const TermOfUseEdit: NextPage = () => {
  return (
    <DefaultLayout title="Term Of Use" description="Term Of Use">
      <TermOfUseEditComponent />
    </DefaultLayout>
  );
};

export default TermOfUseEdit;
