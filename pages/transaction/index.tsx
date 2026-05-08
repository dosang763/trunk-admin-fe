import { NextPage } from "next";
import { useEffect, useState } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import TransactionDetailsComponent from "../../app/components/TransactionDetailsComponent";
import { transDetailActions } from "../../app/features/transDetail/transDetailSlice";
import { useAppDispatch, useAppSelector } from "../../app/hooks/common";
import { useRouter } from "next/router";
import { findFirstRouteChild } from "../../app/utils/validate";
import NotAllowAccess from "../../app/components/NotAllowAccess";
import LoadingFullScreen from "../../app/components/LoadingFullScreen";

const Transaction: NextPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    dispatch(transDetailActions.resetState());
  }, [dispatch]);

  useEffect(() => {
    const routeChild = findFirstRouteChild("trans", menuAllowAdminAccess);
    if (!routeChild) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    if (routeChild === "/transaction/details") return;
    router.push(routeChild);
  }, [router, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="Transaction" description="Transaction">
              <TransactionDetailsComponent />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default Transaction;
