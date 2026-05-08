import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import ContentStatistics from "@/app/features/statistics/components/ContentStatistics";

const ContentStatsPage = () => {
  return (
    <DefaultLayout title="Content Stats" description="Content Stats">
      <ContentStatistics />
    </DefaultLayout>
  );
};

export default ContentStatsPage;
