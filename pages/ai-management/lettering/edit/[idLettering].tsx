import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import LetteringEditPage from "@/app/features/ai-webtoon/lettering/pages/LetteringEditPage";
import { NextPage } from "next";

const EditLettering: NextPage = () => {
  return (
    <DefaultLayout title="Admin Lettering Edit" description="Admin lettering edit">
      <LetteringEditPage />
    </DefaultLayout>
  );
};

export default EditLettering;
