import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import ComicUploadComponent from "../../../../app/components/pages/comics-management/ComicUploadComponent";

const UploadComic: NextPage = () => {
  return (
    <DefaultLayout
      title="Comics Management - Upload Comics"
      description="Comics Management - Upload Comics"
    >
      <ComicUploadComponent />
    </DefaultLayout>
  );
};

export default UploadComic;
