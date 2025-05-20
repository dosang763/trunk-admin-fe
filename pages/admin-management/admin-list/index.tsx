import type { NextPage } from "next";
import AdminListComponent from "../../../app/components/AdminList";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";

const AdminList: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin List" description="Admin List">
        <AdminListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default AdminList;
