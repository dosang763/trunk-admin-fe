import { NextPage } from "next";
import AdminOverStatisticsComponent from "../../app/features/statistics/components/AdminOverStatisticsComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";

const OverallStatistics: NextPage = () => {
  return (
    <DefaultLayout title="Overall Stats" description="Overall Stats">
      <AdminOverStatisticsComponent />
    </DefaultLayout>
  );
};

export default OverallStatistics;
