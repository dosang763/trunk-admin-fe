import React from "react";
import cn from "classnames";
import { Input } from "../bases/Input";

function InputPercentage({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex items-center justify-center gap-2 relative text-[#171717]/90">
      <Input type="text " className={cn(className)} {...props} />
      <span>%</span>
    </div>
  );
}

export default InputPercentage;
