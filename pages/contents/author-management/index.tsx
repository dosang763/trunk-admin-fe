import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import AuthorManagementComponent from "../../../app/components/pages/author-management/AuthorManagementComponent";

const AuthorManagement: NextPage = () => {
  return (
    <DefaultLayout title="Author Management" description="Author Management">
      <AuthorManagementComponent />
    </DefaultLayout>
  );
};

export default AuthorManagement;
