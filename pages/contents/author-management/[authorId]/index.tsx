import AuthorEditComponent from "@/app/components/AuthorEditComponent";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import { NextPage } from "next";

const AuthorEdit: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Author Management - Edit Author"
        description="Author Management - Edit Author"
      >
        <AuthorEditComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default AuthorEdit;
