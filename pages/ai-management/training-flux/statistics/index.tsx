import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import TrainingStatisticsListFlux from "@/app/components/TrainingStatisticsListFlux";
import type { NextPage } from "next";
const TrainingStatisticsFlux: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Training Statistics " description="Training Statistics">
        <TrainingStatisticsListFlux />
      </DefaultLayout>
    </Protector>
  );
};

export default TrainingStatisticsFlux;
