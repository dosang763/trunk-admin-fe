import { useEffect, useState } from "react";
import { useAppSelector } from "../../hooks/common";
import SideBarSection from "../commons/SideBarSection";
import { tabClaimOptions } from "../ClaimRequestsComponent";
import { checkTabAllowAccess } from "../../utils/validate";

interface Props {
  handleClickTab: () => void;
}

const ClaimRequestSideBarSection = ({ handleClickTab }: Props) => {
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowSection, setShowSection] = useState<boolean>(true);

  useEffect(() => {
    const tabs = tabClaimOptions.filter((item) => {
      const isTabAllowAccess = checkTabAllowAccess(item.value, menuAllowAdminAccess);
      if (isTabAllowAccess) return item;
    });
    if (tabs.length) setShowSection(true);
    else setShowSection(false);
  }, [menuAllowAdminAccess]);

  return null;
  // return bShowSection ? (
  //   <SideBarSection
  //     title="Claim Requests"
  //     value="claim"
  //     handleClickTab={handleClickTab}
  //     firstRoute="/claim-requests"
  //   />
  // ) : null;
};

export default ClaimRequestSideBarSection;
