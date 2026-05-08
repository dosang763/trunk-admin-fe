import cn from "classnames";
import React from "react";
import { Button } from "../bases/Button";
import PlusIcon from "../icons/PlusIcon";

function ButtonAddNew({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <div className="flex relative">
      <Button {...props} className={cn("btn btn-secondary btn-md ", className)}>
        <div className="w-[18px] h-[18px]">
          <PlusIcon className="fill-[#DC413A]" />
        </div>
        <div className="pl-1">{children}</div>
      </Button>
    </div>
  );
}

export default ButtonAddNew;
