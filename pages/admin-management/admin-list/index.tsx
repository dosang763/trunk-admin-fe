import type { NextPage } from "next";
import AdminListComponent from "../../../app/components/AdminList";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";

const AdminList: NextPage = () => {
  return (
    <DefaultLayout title="Admin List" description="Admin List">
      <AdminListComponent />
    </DefaultLayout>
  );
};

export default AdminList;
