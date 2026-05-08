import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TrainingStatisticsList from "@/app/components/TrainingStatisticsList";
import type { NextPage } from "next";

const TrainingStatistics: NextPage = () => {
  return (
    <DefaultLayout title="Training Statistics " description="Training Statistics">
      <TrainingStatisticsList />
    </DefaultLayout>
  );
};

export default TrainingStatistics;
