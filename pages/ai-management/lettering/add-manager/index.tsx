import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import LetteringAddManagerPage from "@/app/features/ai-webtoon/lettering/pages/LetteringAddManagerPage";
import { NextPage } from "next";

const LetteringAddManager: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin Lettering Add Manager" description="Admin lettering add manager">
        <LetteringAddManagerPage />
      </DefaultLayout>
    </Protector>
  );
};

export default LetteringAddManager;
