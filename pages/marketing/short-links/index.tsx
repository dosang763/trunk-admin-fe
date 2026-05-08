import type { NextPage } from "next";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import ShortLinksComponent from "@/app/components/pages/marketing/ShortLinksComponent";

const ShortLinksPage: NextPage = () => {
  return (
    <DefaultLayout title="Short Links" description="Short Links">
      <ShortLinksComponent />
    </DefaultLayout>
  );
};

export default ShortLinksPage;
