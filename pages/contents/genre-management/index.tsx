import { NextPage } from "next";
import React from "react";
import Protector from "../../../app/components/layouts/Protector";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import GenreManagementComponent from "../../../app/components/GenreManagementComponent";

const ComicsManagement: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Genre Management" description="Genre Management">
        <GenreManagementComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default ComicsManagement;
