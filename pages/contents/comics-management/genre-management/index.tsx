import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import GenreManagementComponent from "@/app/components/pages/comics-management/genre-management/GenreManagementComponent";
import { NextPage } from "next";
import React from "react";

const ComicsManagement: NextPage = () => {
  return (
    <DefaultLayout title="Genre Management" description="Genre Management">
      <GenreManagementComponent />
    </DefaultLayout>
  );
};

export default ComicsManagement;
