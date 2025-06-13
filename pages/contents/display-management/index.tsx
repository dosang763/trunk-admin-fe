import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import DisplayManagementComponent from "../../../app/components/DisplayManagement";

const DisplayManagement: NextPage = () => {
  return (
    <DefaultLayout title="Display Management" description="Display Management">
      <DisplayManagementComponent />
    </DefaultLayout>
  );
};

export default DisplayManagement;
