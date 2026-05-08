import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingSyntheticData from "@/app/features/ai-webtoon/synthetic-data/pages/TrainingSyntheticData";
import { NextPage } from "next";

const DetailTrainingSyntheticDataPage: NextPage = () => {
  return (
    <DefaultLayout title="Synthetic Data Detail" description="Synthetic Data Detail">
      <TrainingSyntheticData />
    </DefaultLayout>
  );
};

export default DetailTrainingSyntheticDataPage;
