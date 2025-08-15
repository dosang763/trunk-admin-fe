import DefaultLayout from "@/app/components/layouts/DefaultLayout";
// import Protector from "@/app/components/layouts/Protector";
import TrainingStatisticsList from "@/app/components/TrainingStatisticsList";
import type { NextPage } from "next";

const TrainingStatistics: NextPage = () => {
  return (
    // <Protector>
    <DefaultLayout title="Training Statistics " description="Training Statistics">
      <TrainingStatisticsList />
    </DefaultLayout>
    // </Protector>
  );
};

export default TrainingStatistics;
