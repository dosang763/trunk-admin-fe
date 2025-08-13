import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import LoadingFullScreen from "@/app/components/LoadingFullScreen";
import NotAllowAccess from "@/app/components/NotAllowAccess";
import { useAppSelector } from "@/app/hooks/common";
import { findFirstRouteChild } from "@/app/utils/validate";
import type { NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import CreateCharacter from "./create-character";

const AIManagement: NextPage = () => {
  const router = useRouter();
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowNotAllowAccessPage, setShowNotAllowAccessPage] = useState<boolean>(false);

  useEffect(() => {
    const routeChild = findFirstRouteChild("ai", menuAllowAdminAccess);
    if (!routeChild) {
      setShowNotAllowAccessPage(true);
      return;
    }
    setShowNotAllowAccessPage(false);
    router.push(routeChild);
  }, [router, menuAllowAdminAccess]);

  return (
    <Protector>
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && !bShowNotAllowAccessPage) {
          return (
            <DefaultLayout title="AI" description="AI">
              <CreateCharacter />
            </DefaultLayout>
          );
        } else if (menuAllowAdminAccess.length > 0 && bShowNotAllowAccessPage) {
          return <NotAllowAccess />;
        }
      })()}
    </Protector>
  );
};

export default AIManagement;
