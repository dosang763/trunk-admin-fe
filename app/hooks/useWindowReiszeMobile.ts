import { useCallback, useEffect, useState } from "react";

export const useWindowResizeMobile = (inerWidth: number) => {
  const widthMobile = inerWidth || 575;
  const isClient = typeof window !== "undefined";
  const [isMobile, setIsMobile] = useState<boolean>(isClient && window.innerWidth < widthMobile);

  const windowResizeListener = useCallback(() => {
    setIsMobile(isClient && window.innerWidth < widthMobile);
  }, [isClient, widthMobile]);

  useEffect(() => {
    if (isClient) {
      window && window.addEventListener("resize", windowResizeListener);

      return () => window && window.removeEventListener("resize", windowResizeListener);
    }
  }, [isClient, widthMobile, windowResizeListener]);

  return isMobile;
};
