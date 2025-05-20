import { NextPage } from "next";
import React from "react";
import Protector from "../../../../app/components/layouts/Protector";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import ComicEditComponent from "../../../../app/components/ComicEditComponent";

const EditComic: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout
        title="Comics Management - Edit Comics"
        description="Comics Management - Edit Comics"
      >
        <ComicEditComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EditComic;
