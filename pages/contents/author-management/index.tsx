import { NextPage } from "next";
import React from "react";
import Protector from "../../../app/components/layouts/Protector";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import AuthorManagementComponent from "../../../app/components/AuthorManagementComponent";

const AuthorManagement: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Author Management" description="Author Management">
        <AuthorManagementComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default AuthorManagement;
