import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import LetteringAddManagerPage from "@/app/features/ai-webtoon/lettering/pages/LetteringAddManagerPage";
import { NextPage } from "next";

const LetteringAddManager: NextPage = () => {
  return (
    <DefaultLayout title="Admin Lettering Add Manager" description="Admin lettering add manager">
      <LetteringAddManagerPage />
    </DefaultLayout>
  );
};

export default LetteringAddManager;
