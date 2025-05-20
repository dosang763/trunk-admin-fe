import { NextPage } from "next";
import React from "react";
import Protector from "../../../../../../app/components/layouts/Protector";
import DefaultLayout from "../../../../../../app/components/layouts/DefaultLayout";
import EpisodeEditComponent from "../../../../../../app/components/EpisodeEditComponent";

const EpisodeEdit: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Comics Management - Edit Episode"
        description="Comics Management - Edit Episode"
      >
        <EpisodeEditComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EpisodeEdit;
