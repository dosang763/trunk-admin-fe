import { useEffect, useState } from "react";
import { useAppSelector } from "../../hooks/common";
import SideBarSection from "../commons/SideBarSection";
import { tabSystemOptions } from "../../../pages/system-config";
import { checkTabAllowAccess } from "../../utils/validate";

interface Props {
  handleClickTab: () => void;
}

const SystemConfigSideBarSection = ({ handleClickTab }: Props) => {
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowSection, setShowSection] = useState<boolean>(true);

  useEffect(() => {
    const tabs = tabSystemOptions.filter((item) => {
      const isTabAllowAccess = checkTabAllowAccess(item.value, menuAllowAdminAccess);
      if (isTabAllowAccess) return item;
    });

    console.log(tabs);

    if (tabs.length) setShowSection(true);
    else setShowSection(false);
  }, [menuAllowAdminAccess]);

  return null;
  // return bShowSection ? (
  //   <SideBarSection
  //     title="System Configuration"
  //     value="system"
  //     handleClickTab={handleClickTab}
  //     firstRoute="/system-config"
  //   />
  // ) : null;
};

export default SystemConfigSideBarSection;
