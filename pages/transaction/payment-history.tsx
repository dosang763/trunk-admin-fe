import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import PaymentHistory from "@/app/features/Transaction/PaymentHistory";

const PaymentHistoryPage = () => {
  return (
    <DefaultLayout title="Payment History" description="Payment History">
      <PaymentHistory />
    </DefaultLayout>
  );
};

export default PaymentHistoryPage;
