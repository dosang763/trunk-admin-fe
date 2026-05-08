import CategoryManagement from "@/app/features/customerService/faq/components/CategoryManagement";
import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";

const CategoryManagementPage: NextPage = () => {
  return (
    <DefaultLayout title="Category Management" description="Category Management">
      <CategoryManagement />
    </DefaultLayout>
  );
};

export default CategoryManagementPage;
