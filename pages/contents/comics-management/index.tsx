import { NextPage } from "next";
import React from "react";
import Protector from "../../../app/components/layouts/Protector";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import ComicsManagementComponent from "../../../app/components/ComicsManagementComponent";

const ComicsManagement: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Comics Management" description="Comics Management">
        <ComicsManagementComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default ComicsManagement;
