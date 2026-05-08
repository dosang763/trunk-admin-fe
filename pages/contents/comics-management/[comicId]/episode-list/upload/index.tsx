import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../../../../app/components/layouts/DefaultLayout";
import EpisodeUploadComponent from "../../../../../../app/components/pages/comics-management/episode-list/EpisodeUploadComponent";

const EpisodeUpload: NextPage = () => {
  return (
    <DefaultLayout
      title="Comics Management - Upload Episode"
      description="Comics Management - Upload Episode"
    >
      <EpisodeUploadComponent />
    </DefaultLayout>
  );
};

export default EpisodeUpload;
