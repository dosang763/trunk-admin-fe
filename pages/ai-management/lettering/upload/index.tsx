import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import LetteringUploadPage from "@/app/features/ai-webtoon/lettering/pages/LetteringUploadPage";
import { NextPage } from "next";

const LetteringUpload: NextPage = () => {
  return (
    <DefaultLayout title="Admin Lettering Upload" description="Admin lettering upload">
      <LetteringUploadPage />
    </DefaultLayout>
  );
};

export default LetteringUpload;
