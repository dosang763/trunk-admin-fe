import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingStatisticsList from "@/app/components/TrainingStatisticsList";

const StatisticsById = () => {
  return (
    <DefaultLayout title="Training Statistics " description="Training Statistics">
      <TrainingStatisticsList />
    </DefaultLayout>
  );
};

export default StatisticsById;
