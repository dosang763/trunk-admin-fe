import { useCallback, useState } from "react";
import SystemHeader from "../commons/PageHeader";
import { BannerDisplay } from "./BannerDisplay";
import { GenreDisplay } from "./GenreDisplay";
import { PopularDisplay } from "./PopularDisplay";
import { TAB_DISPLAY_MANAGEMENT } from "@/app/utils/enum";

const tabOptions = [
  {
    label: "Adult",
    value: TAB_DISPLAY_MANAGEMENT.ADULT,
  },
  {
    label: "Non-Adult",
    value: TAB_DISPLAY_MANAGEMENT.NON_ADULT,
  },
];

const DisplayManagementComponent = () => {
  const [headerTab, setHeaderTab] = useState<TAB_DISPLAY_MANAGEMENT>(TAB_DISPLAY_MANAGEMENT.ADULT);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      setHeaderTab(tab as TAB_DISPLAY_MANAGEMENT);
    },
    [setHeaderTab]
  );

  return (
    <div className="grid-rows-[80px_1fr] pb-7">
      <div className="h-full pb-7">
        <SystemHeader
          tab={headerTab as string}
          onSetTab={handleClickChangeHeaderTab}
          tabOptions={tabOptions}
          pageTitle="Admin  >  Contents  >  Display Managements"
        />
        <div className="relative pt-5 flex-col border-t gap-5 px-7  grid grid-cols-none">
          <BannerDisplay activeTab={headerTab} />
          <GenreDisplay activeTab={headerTab} />
          <PopularDisplay activeTab={headerTab} />
        </div>
      </div>
    </div>
  );
};

export default DisplayManagementComponent;
