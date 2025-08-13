import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import SamplePage from "@/app/features/ai-webtoon/training-sdxl/pages/SamplePage";
import { NextPage } from "next";

const DetailSamplePage: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Sample Detail" description="Sample Detail">
        <SamplePage />
      </DefaultLayout>
    </Protector>
  );
};

export default DetailSamplePage;
