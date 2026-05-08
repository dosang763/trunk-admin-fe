import cn from "classnames";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import LoadingIcon from "./icons/LoadingIcon";

type Props = {
  children: React.ReactNode;
};
function LoadingWrapper({ children }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const turnOffLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  const turnOnLoading = useCallback(() => {
    setIsLoading(true);
  }, []);

  useEffect(() => {
    router.events.on("routeChangeStart", turnOnLoading);
    router.events.on("routeChangeComplete", turnOffLoading);

    return () => {
      router.events.off("routeChangeStart", turnOnLoading);
      router.events.off("routeChangeComplete", turnOffLoading);
    };
  }, [router.events, turnOffLoading, turnOnLoading]);

  if (isLoading)
    return (
      <div className={cn("h-screen justify-center items-center flex")}>
        <div className="w-[54px] h-[57px] animate-spin ">
          <LoadingIcon />
        </div>
      </div>
    );

  return <>{children}</>;
}

export default LoadingWrapper;
