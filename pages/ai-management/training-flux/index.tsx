import { TypeTraining } from "@/app/API/CharacterService.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import TrainingListPage from "@/app/components/TrainingList";

const TrainingFluxPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Training" description="Training">
        <TrainingListPage type={TypeTraining.FLUX} />
      </DefaultLayout>
    </Protector>
  );
};

export default TrainingFluxPage;
