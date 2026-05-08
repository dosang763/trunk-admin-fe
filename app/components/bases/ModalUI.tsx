import cn from "classnames";
import { HTMLAttributes, useCallback, useEffect } from "react";
import CloseIcon from "../icons/CloseIcon";
import classNames from "classnames";

type Props = {
  children: React.ReactNode;
  className?: string;
  bCloseBtn?: boolean;
  bBlockClickBGCloseModal?: boolean;
  onClose?: () => void;
  isOpen: boolean;
  title?: string;
  titleClass?: string;
} & HTMLAttributes<HTMLDivElement>;

export default function ModalUI({
  children,
  className,
  bCloseBtn = true,
  bBlockClickBGCloseModal = false,
  onClose,
  isOpen,
  title,
  titleClass,
  ...props
}: Props): JSX.Element {
  const handleClickBackground = useCallback(() => {
    if (bBlockClickBGCloseModal) return;
    onClose?.();
  }, [onClose, bBlockClickBGCloseModal]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [isOpen]);

  return isOpen ? (
    <div
      className="fixed top-0 left-0 bottom-0 right-0 z-50 flex justify-center items-center"
      {...props}
    >
      {/* Backdrop */}
      <div
        onClick={handleClickBackground}
        className="absolute top-0 left-0 bottom-0 right-0 bg-modal-backdrop/70"
      ></div>
      <div
        className={cn(
          "flex flex-col items-start relative mx-6 p-8 bg-white rounded-2xl overflow-hidden max-h-[90vh]",
          className
        )}
      >
        {/* Header */}
        <div className="flex justify-between items-center w-full mb-4">
          <h2 className={classNames("text-xl font-bold", titleClass)}>{title}</h2>
          {bCloseBtn && (
            <div onClick={onClose} className="h-icon-sm w-icon-sm cursor-pointer">
              <CloseIcon className="fill-icon" />
            </div>
          )}
        </div>
        {/* Body */}
        <div className="w-full flex-grow">{children}</div>
      </div>
    </div>
  ) : (
    <></>
  );
}
