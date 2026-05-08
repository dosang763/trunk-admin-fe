import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import AuthorRegistrationComponent from "../../../../app/components/pages/author-management/AuthorRegistrationComponent";

const AuthorRegistration: NextPage = () => {
  return (
    <DefaultLayout
      title="Author Management - New Author"
      description="Author Management - New Author"
    >
      <AuthorRegistrationComponent />
    </DefaultLayout>
  );
};

export default AuthorRegistration;
