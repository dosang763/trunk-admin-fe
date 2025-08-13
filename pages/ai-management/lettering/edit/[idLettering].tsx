import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import LetteringEditPage from "@/app/features/ai-webtoon/lettering/pages/LetteringEditPage";
import { NextPage } from "next";

const EditLettering: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin Lettering Edit" description="Admin lettering edit">
        <LetteringEditPage />
      </DefaultLayout>
    </Protector>
  );
};

export default EditLettering;
