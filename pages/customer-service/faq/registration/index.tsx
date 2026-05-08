import { NextPage } from "next";
import FaqRegistration from "@/app/features/customerService/faq/components/FaqRegistration";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";

const Registration: NextPage = () => {
  return (
    <DefaultLayout title="Registration" description="Registration">
      <FaqRegistration />
    </DefaultLayout>
  );
};

export default Registration;
