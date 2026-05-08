import LoadingIcon from "./icons/LoadingIcon";

const LoadingFullScreen = () => {
  return (
    <div className="w-full h-screen flex items-center justify-center">
      <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
    </div>
  );
};

export default LoadingFullScreen;
