import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import ComicsManagementComponent from "../../../app/components/pages/comics-management/ComicsManagementComponent";

const ComicsManagement: NextPage = () => {
  return (
    <DefaultLayout title="Comics Management" description="Comics Management">
      <ComicsManagementComponent />
    </DefaultLayout>
  );
};

export default ComicsManagement;
