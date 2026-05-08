import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import LetteringPage from "@/app/features/ai-webtoon/lettering/pages/LetteringPage";
import { NextPage } from "next";

const Lettering: NextPage = () => {
  return (
    <DefaultLayout title="Admin Lettering" description="Admin lettering">
      <LetteringPage />
    </DefaultLayout>
  );
};

export default Lettering;
