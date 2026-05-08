import React from "react";
import cn from "classnames";
import { Input } from "../bases/Input";
import successIcon from "../../../public/svg/success-icon.svg";

function InputSuccess({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="max-w-[250px] relative">
      <Input type="text" className={cn(className, "border-success")} {...props} />
      <div
        className="absolute top-1/2 right-3 -translate-y-1/2 w-[18px] h-[18px] bg-center bg-no-repeat "
        style={{ backgroundImage: `url(${successIcon.src})` }}
      ></div>
    </div>
  );
}

export default InputSuccess;
