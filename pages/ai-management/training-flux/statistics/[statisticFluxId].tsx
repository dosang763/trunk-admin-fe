import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingStatisticsListFlux from "@/app/components/TrainingStatisticsListFlux";

const StatisticsFluxById = () => {
  return (
    <DefaultLayout title="Training Statistics " description="Training Statistics">
      <TrainingStatisticsListFlux />
    </DefaultLayout>
  );
};

export default StatisticsFluxById;
