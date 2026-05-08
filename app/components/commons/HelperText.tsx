import cn from "classnames";
import React, { InputHTMLAttributes } from "react";

function HelperText({ className, children, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div
      className={cn(className, "h-[18px] font-normal text-xs text-[#E36761] leading-[18px] mt-1")}
      {...props}
    >
      {children}
    </div>
  );
}

export default HelperText;
