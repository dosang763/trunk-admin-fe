import type { NextPage } from "next";
import MemberDetailsComponent from "../../../../app/components/MemberDetailsComponent";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import { useRouter } from "next/router";

const MemberDetails: NextPage = () => {
  const router = useRouter();
  const { email, id } = router.query;
  return (
    <Protector>
      <DefaultLayout title="Member Detail" description="Member Detail">
        <MemberDetailsComponent email={email} id={id} />
      </DefaultLayout>
    </Protector>
  );
};

export default MemberDetails;
