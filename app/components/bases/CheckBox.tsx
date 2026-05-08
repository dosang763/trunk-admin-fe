import classNames from "classnames";
import React, { useCallback } from "react";
import CheckedIcon from "../icons/CheckedIcon";

interface Props {
  checked?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

function CheckBox({ checked, disabled, children, onClick }: Props) {
  const handleOnClicked = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
      if (disabled) return;
      onClick && onClick(e);
    },
    [disabled, onClick]
  );

  return (
    <div className="cursor-pointer select-none w-5 h-5 relative" onClick={handleOnClicked}>
      <div
        className={classNames(
          "w-full h-full border-[1.6px] border-[#171717]/30 rounded flex justify-center items-center",
          { "!border-slate-500 opacity-50": disabled }
        )}
      >
        {checked && (
          <div
            className={classNames(
              "bg-[#E36761] w-full h-full rounded",
              "absolute flex items-center justify-center"
            )}
          >
            <CheckedIcon />
          </div>
        )}
      </div>
      {children && (
        <div
          className={classNames("ml-2 first:ml-0 leading-none", {
            "!text-slate-500": disabled,
          })}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default CheckBox;
