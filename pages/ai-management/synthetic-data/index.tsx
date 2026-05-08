import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import SyntheticDataPage from "@/app/features/ai-webtoon/synthetic-data/pages/SyntheticDataPage";

const SyntheticData = () => {
  return (
    <DefaultLayout title="Synthetic Data" description="synthetic-data">
      <SyntheticDataPage />
    </DefaultLayout>
  );
};

export default SyntheticData;
