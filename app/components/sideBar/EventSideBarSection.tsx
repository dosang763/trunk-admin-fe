import { useEffect, useState } from "react";
import { useAppSelector } from "../../hooks/common";
// import SideBarSection from "../commons/SideBarSection";

interface Props {
  handleClickTab: () => void;
}

const EventSideBarSection = ({ handleClickTab }: Props) => {
  const { menuAllowAdminAccess } = useAppSelector((state) => state.menuManagement);
  const [bShowSection, setShowSection] = useState<boolean>(true);

  useEffect(() => {
    const menu = menuAllowAdminAccess.filter((item: any) => {
      return item.title === "[Event]";
    });
    if (menu.length) setShowSection(true);
    else setShowSection(false);
  }, [menuAllowAdminAccess]);

  return null;
  // return bShowSection ? (
  //   <SideBarSection
  //     title="Event"
  //     value="event"
  //     handleClickTab={handleClickTab}
  //     firstRoute="/event"
  //   />
  // ) : null;
};

export default EventSideBarSection;
