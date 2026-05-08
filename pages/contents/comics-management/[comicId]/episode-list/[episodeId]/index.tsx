import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../../../../app/components/layouts/DefaultLayout";
import EpisodeEditComponent from "../../../../../../app/components/pages/comics-management/episode-list/EpisodeEditComponent";

const EpisodeEdit: NextPage = () => {
  return (
    <DefaultLayout
      title="Comics Management - Edit Episode"
      description="Comics Management - Edit Episode"
    >
      <EpisodeEditComponent />
    </DefaultLayout>
  );
};

export default EpisodeEdit;
