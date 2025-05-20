import { NextPage } from "next";
import { useRouter } from "next/router";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import { TTabelName } from "../../../../app/components/MemberDetailsComponent";
import TableDetailsComponent from "../../../../app/components/TableDetailsComponent";

const TableDetails: NextPage = () => {
  const router = useRouter();
  const { tableName, id } = router.query;
  return (
    <Protector>
      <DefaultLayout title="Full Member Detail" description="Full Member Detail">
        <TableDetailsComponent tableName={tableName as keyof TTabelName} id={id} />
      </DefaultLayout>
    </Protector>
  );
};

export default TableDetails;
