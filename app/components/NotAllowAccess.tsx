const NotAllowAccess = () => {
  return (
    <div className="w-full h-screen flex items-center justify-center">
      <h1 className="inline-block border-r border-current text-2xl mr-5 px-4">403</h1>
      <div className="inline-block">
        <h2>This page could not be access.</h2>
      </div>
    </div>
  );
};

export default NotAllowAccess;
