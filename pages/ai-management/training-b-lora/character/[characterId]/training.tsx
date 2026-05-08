import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainCharacterTrainingBLora from "@/app/features/ai-webtoon/training-b-lora/pages/TrainCharacterTrainingBLora";
import { NextPage } from "next";

const TrainCharacterTrainingBLoraPage: NextPage = () => {
  return (
    <DefaultLayout title="Train Character" description="Train Character">
      <TrainCharacterTrainingBLora />
    </DefaultLayout>
  );
};

export default TrainCharacterTrainingBLoraPage;
