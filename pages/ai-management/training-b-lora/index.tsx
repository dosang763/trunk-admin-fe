import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingBLoraPage from "@/app/features/ai-webtoon/training-b-lora/pages/TrainingBLoraPage";

const TrainingModelBLoraPage = () => {
  return (
    <DefaultLayout title="Training (B Lora Style)" description="Training (B Lora Style)">
      <TrainingBLoraPage />
    </DefaultLayout>
  );
};

export default TrainingModelBLoraPage;
