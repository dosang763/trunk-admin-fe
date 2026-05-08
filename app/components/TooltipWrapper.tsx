import classNames from "classnames";
import React from "react";

type Props = {
  children: React.ReactNode;
  message: string | undefined | boolean;
};
function TooltipWrapper({ children, message }: Props) {
  return (
    <div className={classNames("relative")}>
      {children}
      {message && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 whitespace-nowrap  text-[14px]  text-[#DC413A]/90 bg-[#FBECEB]  px-2 py-1 text-center shadow-lg rounded-md">
          {message}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 h-4 w-4 bg-[#FBECEB] triangle"></div>
        </div>
      )}
    </div>
  );
}

export default TooltipWrapper;
