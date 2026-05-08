import { NextPage } from "next";
import React from "react";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import ComicEditComponent from "../../../../app/components/pages/comics-management/ComicEditComponent";

const EditComic: NextPage = () => {
  return (
    <DefaultLayout
      title="Comics Management - Edit Comics"
      description="Comics Management - Edit Comics"
    >
      <ComicEditComponent />
    </DefaultLayout>
  );
};

export default EditComic;
