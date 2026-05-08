import React from "react";
import cn from "classnames";
import { Input } from "../bases/Input";
import errorIcon from "../../../public/svg/error-icon.svg";

function InputSuccess({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="max-w-[250px] relative">
      <Input type="text" className={cn(className, "border-err")} {...props} />
      <div
        className="absolute top-1/2 right-3 -translate-y-1/2 w-[18px] h-[18px] bg-center bg-no-repeat "
        style={{ backgroundImage: `url(${errorIcon.src})` }}
      ></div>
    </div>
  );
}

export default InputSuccess;
