import cn from "classnames";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../bases/Button";
import DropDownIcon from "../icons/DropDownIcon";
import LoadingIcon from "../icons/LoadingIcon";
import UpdatingIcon from "../icons/UpdatingIcon";

interface Props extends React.BaseHTMLAttributes<HTMLDivElement> {
  title: string;
  isButtonUpdate: boolean;
  onUpdateBtnClickedHandler?: React.MouseEventHandler<HTMLElement>;
  additionalActionNode?: React.ReactNode;
  additionalActiontTitleNode?: React.ReactNode;
  expand?: boolean;
  disableSubmit?: boolean;
  isUpdating?: boolean;
  isLoading?: boolean;
  contentProps?: React.BaseHTMLAttributes<HTMLDivElement>;
  onToggle?: (isOpen: boolean) => void;
  showBtnDropdown?: boolean;
  btnRigntCutomerNode?: React.ReactNode;
}

function ConfigurationSection({
  expand = false,
  title,
  isButtonUpdate,
  additionalActionNode,
  additionalActiontTitleNode,
  onUpdateBtnClickedHandler,
  disableSubmit = false,
  children,
  isUpdating,
  isLoading = false,
  contentProps,
  onToggle,
  showBtnDropdown = true,
  btnRigntCutomerNode,
}: Props) {
  const [bIsOpen, setbIsOpen] = useState<boolean>(expand);
  const rfConfigurationSection = useRef<HTMLElement>(null);

  const onExpansionToggleClicked = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
      const newIsOpen = !bIsOpen;
      setbIsOpen(newIsOpen);
      onToggle?.(newIsOpen);
    },
    [bIsOpen, onToggle]
  );

  const handleOnUpdateBtnClicked = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation();
      onUpdateBtnClickedHandler && onUpdateBtnClickedHandler(e);
    },
    [onUpdateBtnClickedHandler]
  );

  useEffect(() => {
    if (!bIsOpen || !window || !rfConfigurationSection.current) return;
    const getYpositionFromElementToMarginTop =
      rfConfigurationSection.current?.getBoundingClientRect().top;
    window.scrollBy({ top: getYpositionFromElementToMarginTop, behavior: "smooth" });
  }, [bIsOpen]);

  return (
    <section
      ref={rfConfigurationSection}
      className={cn("flex flex-col py-6 items-stretch w-full border-b border-b-[#171717]/[10%] ")}
    >
      <div className="flex justify-between items-center min-h-[40px]">
        <div className="flex items-center gap-2">
          <div
            className="text-[#171717] font-bold text-2xl select-none cursor-pointer"
            onClick={onExpansionToggleClicked}
          >
            {title}
          </div>
          {bIsOpen && <div>{additionalActiontTitleNode}</div>}
        </div>

        <div className="flex flex-row justify-end items-center gap-2">
          {bIsOpen && (
            <>
              {additionalActionNode}
              {isButtonUpdate &&
                (!isUpdating ? (
                  <Button
                    onClick={handleOnUpdateBtnClicked}
                    className="btn btn-primary btn-md"
                    disabled={disableSubmit}
                  >
                    Update
                  </Button>
                ) : (
                  <Button className="btn btn-primary btn-md">
                    <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-2">
                      <UpdatingIcon className="fill-icon animate-spin" />
                    </div>
                    Updating...
                  </Button>
                ))}
            </>
          )}
          {btnRigntCutomerNode}
          {showBtnDropdown && (
            <div
              className={cn("transition-transform duration-300 rotate-0 cursor-pointer", {
                "rotate-[180deg]": bIsOpen,
              })}
              onClick={onExpansionToggleClicked}
            >
              <DropDownIcon className="w-[24px] h-[24px]" />
            </div>
          )}
        </div>
      </div>
      <div
        {...contentProps}
        className={cn(
          "transition-all ease-out duration-300 hidden mt-5 scrollbar-none",
          {
            " !block": bIsOpen,
          },
          contentProps?.className
        )}
      >
        {isLoading ? (
          <>
            <div className="flex justify-center items-center min-h-[30vh]">
              <div className="w-[34px] h-[37px] animate-spin ">
                <LoadingIcon />
              </div>
            </div>
          </>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export default ConfigurationSection;
