import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import LetteringPage from "@/app/features/ai-webtoon/lettering/pages/LetteringPage";
import { NextPage } from "next";

const Lettering: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin Lettering" description="Admin lettering">
        <LetteringPage />
      </DefaultLayout>
    </Protector>
  );
};

export default Lettering;
