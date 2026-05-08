import cn from "classnames";
import dynamic from "next/dynamic";
import Head from "next/head";
import React, { useCallback } from "react";
import Footer from "../commons/Footer";
import LoadingWrapper from "../LoadingWrapper";
import PrivateRouter from "./PrivateRouter";
const DynamicSidebar = dynamic(() => import("../commons/Sidebar").then((mod) => mod.default), {
  ssr: false,
});

interface Props extends React.BaseHTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  bHeaderAlwaysOnTop?: boolean;
  headerNode?: React.ReactNode;
  footerNode?: React.ReactNode;
  bFooterOn?: boolean;
  showSidebar?: boolean;
}

export default function DefaultLayout({
  title,
  description,
  footerNode,
  bFooterOn = false,
  showSidebar = true,
  children,
}: Props): React.ReactElement {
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
          "h-full"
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
        "flex justify-start items-stretch"
      )}
    >
      <PrivateRouter>
        <>
          <Head>
            <title>{title}</title>
            <meta name="description" content={description} />
          </Head>
          {showSidebar && <DynamicSidebar />}
          <div className="relative flex flex-col grow overflow-auto">
            <LoadingWrapper>
              {renderMain()}
              {renderFooter()}
            </LoadingWrapper>
          </div>
        </>
      </PrivateRouter>
    </div>
  );
}
