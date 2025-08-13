import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import LetteringUploadPage from "@/app/features/ai-webtoon/lettering/pages/LetteringUploadPage";
import { NextPage } from "next";

const LetteringUpload: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin Lettering Upload" description="Admin lettering upload">
        <LetteringUploadPage />
      </DefaultLayout>
    </Protector>
  );
};

export default LetteringUpload;
