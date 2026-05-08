import AuthorEditComponent from "@/app/components/pages/author-management/AuthorEditComponent";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import { NextPage } from "next";

const AuthorEdit: NextPage = () => {
  return (
    <DefaultLayout
      title="Author Management - Edit Author"
      description="Author Management - Edit Author"
    >
      <AuthorEditComponent />
    </DefaultLayout>
  );
};

export default AuthorEdit;
