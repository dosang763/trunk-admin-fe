import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingStatisticsListFlux from "@/app/components/TrainingStatisticsListFlux";
import type { NextPage } from "next";
const TrainingStatisticsFlux: NextPage = () => {
  return (
    <DefaultLayout title="Training Statistics " description="Training Statistics">
      <TrainingStatisticsListFlux />
    </DefaultLayout>
  );
};

export default TrainingStatisticsFlux;
