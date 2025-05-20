import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import FaqRegistration from "../../../../app/components/FaqRegistration";

const Registration: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Registration" description="Registration">
        <FaqRegistration />
      </DefaultLayout>
    </Protector>
  );
};

export default Registration;
