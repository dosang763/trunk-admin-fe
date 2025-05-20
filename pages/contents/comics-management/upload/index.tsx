import { NextPage } from "next";
import React from "react";
import Protector from "../../../../app/components/layouts/Protector";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import ComicUploadComponent from "../../../../app/components/ComicUploadComponent";

const UploadComic: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Comics Management - Upload Comics"
        description="Comics Management - Upload Comics"
      >
        <ComicUploadComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default UploadComic;
