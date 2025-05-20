import cn from "classnames";
import dynamic from "next/dynamic";
import Head from "next/head";
import React, { useCallback } from "react";
import Footer from "../commons/Footer";
import LoadingWrapper from "../LoadingWrapper";
import { useAllowAdminAccess } from "../../hooks/useAllowAdminAccess";
import NotAllowAccess from "../NotAllowAccess";
import { useAppSelector } from "../../hooks/common";
import LoadingFullScreen from "../LoadingFullScreen";
const DynamicSidebar = dynamic(() => import("../commons/Sidebar"));

interface Props extends React.BaseHTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  bHeaderAlwaysOnTop?: boolean;
  headerNode?: React.ReactNode;
  footerNode?: React.ReactNode;
  bFooterOn?: boolean;
}

export default function DefaultLayout({
  title,
  description,
  footerNode,
  bFooterOn = false,
  children,
}: Props): React.ReactElement {
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const bAllowAdminAccess = useAllowAdminAccess();

  const renderFooter = useCallback(() => {
    if (!bFooterOn) return null;
    if (footerNode) return footerNode;
    return <Footer />;
  }, [bFooterOn, footerNode]);

  const renderMain = useCallback(() => {
    return (
      <main
        className={cn(
          "relative grow w-full bg-primary-background",
          "flex flex-col flex-nowrap justify-start items-stretch",
        )}
      >
        {children}
      </main>
    );
  }, [children]);

  return (
    <div
      className={cn(
        "relative w-full min-h-screen font-primary",
        "flex justify-start items-stretch",
      )}
    >
      {(() => {
        if (menuAllowAdminAccess.length === 0) {
          return <LoadingFullScreen />;
        } else if (menuAllowAdminAccess.length > 0 && bAllowAdminAccess) {
          return (
            <>
              <Head>
                <title>{title}</title>
                <meta name="description" content={description} />
              </Head>
              <DynamicSidebar />
              <div className="relative flex flex-col grow overflow-auto">
                <LoadingWrapper>
                  {renderMain()}
                  {renderFooter()}
                </LoadingWrapper>
              </div>
            </>
          );
        } else if (menuAllowAdminAccess.length > 0 && bAllowAdminAccess) {
          return <NotAllowAccess />;
        } else if (!bAllowAdminAccess) {
          return <NotAllowAccess />;
        }
      })()}
    </div>
  );
}
