import classNames from "classnames";

type AppLoadingProps = {
  open?: boolean;
  className?: string;
};
const AppLoading = ({ open, className }: AppLoadingProps) => {
  if (!open) return null;
  return (
    <div
      className={classNames(
        "fixed top-0 left-0 flex flex-col flex-grow justify-center items-center w-full h-full mt-10 lg:mt-0 backdrop-brightness-50 z-50",
        className
      )}
    >
      <div className="w-14 h-14 animate-spin rounded-full border-4 border-white border-t-4 border-t-red-500"></div>
    </div>
  );
};

export default AppLoading;
