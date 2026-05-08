import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import SamplePage from "@/app/features/ai-webtoon/training-sdxl/pages/SamplePage";
import { NextPage } from "next";

const DetailSamplePage: NextPage = () => {
  return (
    <DefaultLayout title="Sample Detail" description="Sample Detail">
      <SamplePage />
    </DefaultLayout>
  );
};

export default DetailSamplePage;
