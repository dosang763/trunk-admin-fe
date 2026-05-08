import cn from "classnames";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../bases/Button";
import DropDownIcon from "../icons/DropDownIcon";
import EditSumIcon from "../icons/EditSumIcon";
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
  onSaveTitle?: (newTitle: string) => Promise<void>;
  onEditIconClick?: () => void;
  isOpen?: boolean;
  isBulkExpand?: boolean;
}

function ConfigurationSection2({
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
  onEditIconClick,
  isOpen,
  isBulkExpand = false,
}: Props) {
  const [bIsOpen, setbIsOpen] = useState<boolean>(isOpen ?? expand);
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

  // useEffect(() => {
  //   if (!bIsOpen || !window || !rfConfigurationSection.current || isBulkExpand) return;

  //   const getYpositionFromElementToMarginTop =
  //     rfConfigurationSection.current?.getBoundingClientRect().top;
  //   window.scrollBy({ top: getYpositionFromElementToMarginTop, behavior: "smooth" });

  //   // Add resize for textareas when section is opened
  //   const textareas = rfConfigurationSection.current.querySelectorAll("textarea");
  //   textareas.forEach((textarea) => {
  //     textarea.style.height = "auto";
  //     textarea.style.height = textarea.scrollHeight + "px";
  //   });
  // }, [bIsOpen, isBulkExpand]);

  // Update bIsOpen whenever isOpen prop changes
  useEffect(() => {
    if (isOpen !== undefined) {
      setbIsOpen(isOpen);
    }
  }, [isOpen]);

  return (
    <section
      ref={rfConfigurationSection}
      className={cn("flex flex-col py-6 items-stretch w-full border-b border-b-[#171717]/[10%] ")}
    >
      <div
        className="flex justify-between items-center min-h-[40px] cursor-pointer"
        onClick={onExpansionToggleClicked}
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <div className="text-[#171717] font-bold text-2xl select-none cursor-pointer">
              {title}
            </div>
            <Button onClick={onEditIconClick}>
              <EditSumIcon />
            </Button>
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

          <div
            className={cn("transition-transform duration-300 rotate-0 cursor-pointer", {
              "rotate-[180deg]": bIsOpen,
            })}
            onClick={onExpansionToggleClicked}
          >
            <DropDownIcon className="w-[24px] h-[24px]" />
          </div>
        </div>
      </div>
      <div
        {...contentProps}
        className={cn(
          "transition-max-height ease-out duration-300 overflow-hidden mt-5 scrollbar-none",
          {
            "max-h-0": !bIsOpen,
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

export default ConfigurationSection2;
