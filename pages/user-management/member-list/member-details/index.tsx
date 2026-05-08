import type { NextPage } from "next";
import MemberDetailsComponent from "../../../../app/components/pages/user-management/MemberDetailsComponent";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import { useRouter } from "next/router";

const MemberDetails: NextPage = () => {
  const router = useRouter();
  const { email, id } = router.query;
  return (
    <DefaultLayout title="Member Detail" description="Member Detail">
      <MemberDetailsComponent email={email} id={id} />
    </DefaultLayout>
  );
};

export default MemberDetails;
