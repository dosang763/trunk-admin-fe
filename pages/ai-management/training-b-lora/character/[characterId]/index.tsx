import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingBLoraAddCharacter from "@/app/features/ai-webtoon/training-b-lora/pages/TrainingBLoraAddCharacter";
import { NextPage } from "next";

const DetailCharacterBLoraPage: NextPage = () => {
  return (
    <DefaultLayout title="Train Character Detail" description="Train Character Detail">
      <TrainingBLoraAddCharacter />
    </DefaultLayout>
  );
};

export default DetailCharacterBLoraPage;
