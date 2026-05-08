import { TypeTraining } from "@/app/API/CharacterService.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingListPage from "@/app/components/TrainingList";

const TrainingPage = () => {
  return (
    <DefaultLayout title="Training" description="Training">
      <TrainingListPage type={TypeTraining.SDXL} />
    </DefaultLayout>
  );
};

export default TrainingPage;
