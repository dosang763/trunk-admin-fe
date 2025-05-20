import { NextPage } from "next";
import React from "react";
import Protector from "../../../../../../app/components/layouts/Protector";
import DefaultLayout from "../../../../../../app/components/layouts/DefaultLayout";
import EpisodeUploadComponent from "../../../../../../app/components/EpisodeUploadComponent";

const EpisodeUpload: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Comics Management - Upload Episode"
        description="Comics Management - Upload Episode"
      >
        <EpisodeUploadComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EpisodeUpload;
