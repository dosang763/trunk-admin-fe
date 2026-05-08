import { NextPage } from "next";
import { useRouter } from "next/router";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import { TTabelName } from "../../../../app/components/pages/user-management/MemberDetailsComponent";
import TableDetailsComponent from "../../../../app/components/TableDetailsComponent";

const TableDetails: NextPage = () => {
  const router = useRouter();
  const { tableName, id, email } = router.query;

  return (
    <DefaultLayout title="Full Member Detail" description="Full Member Detail">
      <TableDetailsComponent tableName={tableName as keyof TTabelName} id={id} email={email} />
    </DefaultLayout>
  );
};

export default TableDetails;
