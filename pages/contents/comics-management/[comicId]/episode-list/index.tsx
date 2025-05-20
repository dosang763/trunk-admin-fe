import { NextPage } from "next";
import React from "react";
import Protector from "../../../../../app/components/layouts/Protector";
import DefaultLayout from "../../../../../app/components/layouts/DefaultLayout";
import EpisodeListComponent from "../../../../../app/components/EpisodeListComponent";

const EpisodeList: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Comics Management - Episode List"
        description="Comics Management - Episode List"
      >
        <EpisodeListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EpisodeList;
