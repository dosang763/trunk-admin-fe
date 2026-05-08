import classNames from "classnames";
import React, { BaseHTMLAttributes, useCallback } from "react";
import { accessibilityActions } from "../../features/accessibility/accessibilitySlice";
import { useAppDispatch } from "../../hooks/common";
import MenuIcon from "../icons/MenuIcon";
import WalletIcon from "../icons/WalletIcon";
import { Branding } from "./Branding";

interface Props extends BaseHTMLAttributes<HTMLDivElement> {
  bAlwaysOnTop?: boolean;
}

export default function Header({ bAlwaysOnTop }: Props): React.ReactElement {
  const dispatch = useAppDispatch();

  const handleOnMenuBtnClicked = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      dispatch(accessibilityActions.toggleSidebar());
    },
    [dispatch],
  );

  const renderActions = useCallback(() => {
    return (
      <div className="flex flex-row">
        <div className="grow-0 shrink-0">
          <WalletIcon className="fill-icon-dark" />
        </div>
      </div>
    );
  }, []);

  const renderNavigations = useCallback(() => {
    return <div className="grow shrink flex flex-row">Navigations</div>;
  }, []);

  return (
    <header
      className={classNames({ "!z-50": bAlwaysOnTop }, "mx-8 h-header flex flex-row items-center")}
    >
      <div className="flex flex-row justify-start items-center">
        <div
          className="grow-0 shrink-0 w-icon-sm h-icon-sm cursor-pointer"
          onClick={handleOnMenuBtnClicked}
        >
          <MenuIcon className="fill-icon-dark" />
        </div>
        <Branding />
      </div>
      {renderNavigations()}
      {renderActions()}
    </header>
  );
}
