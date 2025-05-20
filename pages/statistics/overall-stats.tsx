import { NextPage } from "next";
import AdminOverStatisticsComponent from "../../app/components/AdminOverStatisticsComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";

const OverallStatistics: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Overall Stats" description="Overall Stats">
        <AdminOverStatisticsComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default OverallStatistics;
