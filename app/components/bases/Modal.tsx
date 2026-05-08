import ReactDOM from "react-dom";
import cn from "classnames";
import CloseIcon from "../icons/CloseIcon";
import { useCallback } from "react";
import { useAppDispatch } from "../../hooks/common";
import { modalSliceActions } from "../../features/modal/modal";

type Props = {
  children: React.ReactNode;
  className?: string;
  container: HTMLElement;
  bCloseBtn?: boolean;
  bBlockClickBGCloseModal?: boolean;
  onCloseHandler?: () => void;
};
export default function Modal({
  children,
  className,
  container,
  bCloseBtn = true,
  bBlockClickBGCloseModal = false,
  onCloseHandler,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch();

  const handleOnCloseBtnClicked = useCallback(() => {
    onCloseHandler && onCloseHandler();
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, onCloseHandler]);

  const handleClickBackground = useCallback(() => {
    if (bBlockClickBGCloseModal) return;
    handleOnCloseBtnClicked();
  }, [handleOnCloseBtnClicked, bBlockClickBGCloseModal]);

  const renderCloseBtn = useCallback(() => {
    if (!bCloseBtn) return;

    return (
      <div
        onClick={handleOnCloseBtnClicked}
        className="self-end h-icon-sm w-icon-sm absolute top-5 right-5 cursor-pointer"
      >
        <CloseIcon className="fill-icon w-full h-full" />
      </div>
    );
  }, [bCloseBtn, handleOnCloseBtnClicked]);

  return ReactDOM.createPortal(
    <div className="fixed top-0 left-0 bottom-0 right-0 z-50 flex justify-center items-center">
      <div
        onClick={handleClickBackground}
        className="absolute top-0 left-0 bottom-0 right-0 bg-modal-backdrop/70"
      ></div>
      <div
        className={cn(
          "flex flex-col items-start relative mx-6 p-8 bg-white rounded-2xl overflow-hidden",
          className
        )}
      >
        {renderCloseBtn()}
        <div className="w-full overflow-auto">{children}</div>
      </div>
    </div>,
    container
  );
}
