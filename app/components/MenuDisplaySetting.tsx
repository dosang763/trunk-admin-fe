import { useCallback, useEffect, useState } from "react";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import CheckBox from "./bases/CheckBox";
import ConfigurationSection from "./commons/ConfigurationSection";

import adminSettingAPI from "../features/configuration/adminSettingAPI";
import { SettingGroup, STATUS } from "../utils/enum";

const MenuDisplaySetting = () => {
  const dispatch = useAppDispatch();
  const [updating, setUpdating] = useState<boolean>(false);
  const [userMenu, setUserMenu] = useState<any[]>([]);

  useEffect(() => {
    adminSettingAPI
      .fetchAdminUIMenu({
        group: SettingGroup.UI_MENU,
      })
      .then((res) => {
        setUserMenu(res.data.data);
      });
  }, []);

  const handleConfirmUpdate = useCallback(() => {
    setUpdating(true);
    adminSettingAPI
      .updateAdminSetting({
        settings: userMenu.map((item) => {
          return {
            key: item.key,
            status: item.status,
          };
        }),
      })
      .then((_res: any) => {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved.",
            type: "success",
          })
        );
      })
      .catch(() => {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Something went wrong",
            type: "danger",
          })
        );
      })
      .finally(() => setUpdating(false));
  }, [dispatch, userMenu]);

  const handleOnUpdateBtnClicked = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Would you like to confirm the modifications?",
        onActionHandler: () => handleConfirmUpdate(),
        confirmText: "Yes",
        cancelText: "No",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  }, [dispatch, userMenu, handleConfirmUpdate]);

  const changeStatus = (item: any) => {
    const newMenuUser = userMenu.map((menu) => {
      if (menu.id === item.id) {
        return { ...menu, status: menu.status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE };
      }
      return menu;
    });
    setUserMenu(newMenuUser as any);
  };

  return (
    <ConfigurationSection
      title="Menu Display Setting"
      onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
      isButtonUpdate={true}
      isUpdating={updating}
      expand
    >
      <div className="flex flex-row gap-8 overflow-auto">
        {userMenu.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2">
            <CheckBox checked={item.status === STATUS.ACTIVE} onClick={() => changeStatus(item)} />
            <div>{item.value}</div>
          </div>
        ))}
      </div>
    </ConfigurationSection>
  );
};

export default MenuDisplaySetting;
