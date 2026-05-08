import { default as classNames, default as cn } from "classnames";
import { ReactNode, useCallback } from "react";
import { Button } from "../bases/Button";

type Props = {
  tab: string;
  onSetTab: (tab: string) => void;
  tabOptions: {
    label: string;
    value: string;
  }[];
  pageTitle: string | ReactNode;
  additionalHeaderComponent?: ReactNode;
  additionalBodyComponent?: ReactNode;
  removePageTitle?: boolean;
  additionalClass?: string;
  onGoBack?: () => void;
};
function PageHeaderWithoutState({
  tab,
  onSetTab,
  tabOptions,
  pageTitle,
  additionalHeaderComponent,
  additionalBodyComponent,
  additionalClass,
  removePageTitle,
  onGoBack,
}: Props) {
  const onClickTabHandler = useCallback(
    (tab: string) => {
      onSetTab(tab);
    },
    [onSetTab]
  );

  return tabOptions.length ? (
    <div
      className={classNames("flex flex-col border-b border-b-[#000000]/10 px-9", additionalClass)}
    >
      {!removePageTitle && (
        <div className="flex flex-row items-center justify-between mb-4">
          <h3 className="font-bold text-[28px] text-#171717]/90 whitespace-nowrap">{pageTitle}</h3>
          {additionalHeaderComponent}
        </div>
      )}
      {additionalBodyComponent}
      <div className="flex flex-row justify-between">
        <div className="flex gap-6 ">
          {tabOptions.map((option, index) => {
            return (
              <p
                onClick={() => {
                  onClickTabHandler(option.value);
                }}
                className={cn(
                  "text-#171717]/30 font-medium pb-2 cursor-pointer whitespace-nowrap",
                  {
                    "border-b-2 border-b-[#0F69E1] text-[#0F69E1]": tab === option.value,
                  }
                )}
                key={index}
              >
                {option.label}
              </p>
            );
          })}
        </div>
        {onGoBack && (
          <Button onClick={onGoBack} className="btn btn-primary btn-md w-[100px] ">
            Go Back
          </Button>
        )}
      </div>
    </div>
  ) : null;
}

export default PageHeaderWithoutState;
