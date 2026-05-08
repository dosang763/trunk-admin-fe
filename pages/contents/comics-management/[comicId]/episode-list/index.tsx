import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../../../app/components/layouts/DefaultLayout";
import EpisodeListComponent from "../../../../../app/components/pages/comics-management/episode-list/EpisodeListComponent";

const EpisodeList: NextPage = () => {
  return (
    <DefaultLayout
      title="Comics Management - Episode List"
      description="Comics Management - Episode List"
    >
      <EpisodeListComponent />
    </DefaultLayout>
  );
};

export default EpisodeList;
