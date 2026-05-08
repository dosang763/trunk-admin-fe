import DisplayManagementComponent from "@/app/components/DisplayManagement";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import { NextPage } from "next";
import React from "react";

const DisplayManagement: NextPage = () => {
  return (
    <DefaultLayout title="Display Management" description="Display Management">
      <DisplayManagementComponent />
    </DefaultLayout>
  );
};

export default DisplayManagement;
