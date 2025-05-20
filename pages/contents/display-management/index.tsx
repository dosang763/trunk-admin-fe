import { NextPage } from "next";
import React from "react";
import Protector from "../../../app/components/layouts/Protector";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import DisplayManagementComponent from "../../../app/components/DisplayManagement";

const DisplayManagement: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Display Management" description="Display Management">
        <DisplayManagementComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default DisplayManagement;
