import classNames from "classnames";
import cn from "classnames";
import { ReactNode, useCallback, useMemo } from "react";
import { useAppSelector } from "../../hooks/common";
import { checkTabAllowAccess } from "../../utils/validate";

type Props = {
  tab: string;
  onSetTab?: (tab: string) => void;
  tabOptions: {
    label: string;
    value: string;
  }[];
  pageTitle: string | ReactNode;
  additionalHeaderComponent?: ReactNode;
  removePageTitle?: boolean;
  additionalClass?: string;
};
function SystemHeader({
  tab,
  onSetTab,
  tabOptions,
  pageTitle,
  additionalHeaderComponent,
  additionalClass,
  removePageTitle,
}: Props) {
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const onClickTabHandler = useCallback(
    (tab: string) => {
      onSetTab?.(tab);
    },
    [onSetTab]
  );

  const tabsAllowAcess = useMemo(() => {
    const tabs = tabOptions.filter((item) => {
      const isTabAllowAccess = checkTabAllowAccess(item.value, menuAllowAdminAccess);
      if (isTabAllowAccess) return item;
    });
    return tabs;
  }, [menuAllowAdminAccess, tabOptions]);

  return tabsAllowAcess.length ? (
    <div
      className={classNames(
        "flex flex-col border-b border-b-[#000000]/10 px-9 mt-7",
        additionalClass
      )}
    >
      {!removePageTitle && (
        <div className="flex flex-row items-center justify-between mb-4">
          <h3 className="font-bold text-[28px] text-#171717]/90 whitespace-nowrap">{pageTitle}</h3>
          {additionalHeaderComponent}
        </div>
      )}

      <div className="flex gap-6 ">
        {tabsAllowAcess.map((option, index) => {
          return (
            <p
              onClick={() => {
                onClickTabHandler(option.value);
              }}
              className={cn("text-#171717]/30 font-medium pb-2 cursor-pointer whitespace-nowrap", {
                "border-b-2 border-b-[#0F69E1] text-[#0F69E1]": tab === option.value,
              })}
              key={index}
            >
              {option.label}
            </p>
          );
        })}
      </div>
    </div>
  ) : null;
}

export default SystemHeader;
