import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingBLoraAddCharacter from "@/app/features/ai-webtoon/training-b-lora/pages/TrainingBLoraAddCharacter";
import { NextPage } from "next";

const TrainingBLoraCharacterPage: NextPage = () => {
  return (
    <DefaultLayout title="Training B Lora" description="Training B Lora">
      <TrainingBLoraAddCharacter />
    </DefaultLayout>
  );
};

export default TrainingBLoraCharacterPage;
