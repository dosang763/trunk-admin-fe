import { NextPage } from "next";
import React from "react";
import Protector from "../../../../app/components/layouts/Protector";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import AuthorRegistrationComponent from "../../../../app/components/AuthorRegistrationComponent";

const AuthorRegistration: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Author Management - New Author"
        description="Author Management - New Author"
      >
        <AuthorRegistrationComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default AuthorRegistration;
