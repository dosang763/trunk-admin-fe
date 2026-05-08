import dynamic from "next/dynamic";
import Head from "next/head";
const DynamicSidebar = dynamic(() => import("./commons/Sidebar"), {
  ssr: false,
});

const NotAllowAccessWithSideBar = () => {
  return (
    <div className="relative w-full min-h-screen font-primary flex justify-start items-stretch">
      <Head>
        <title>Page Access Failed</title>
        <meta name="description" content="Page Access Failed" />
      </Head>
      <DynamicSidebar />
      <div className="w-full flex flex-row items-center justify-center">
        <h1 className="inline-block border-r border-current text-2xl mr-5 px-4">403</h1>
        <div className="inline-block">
          <h2>This page could not be access.</h2>
        </div>
      </div>
    </div>
  );
};

export default NotAllowAccessWithSideBar;
