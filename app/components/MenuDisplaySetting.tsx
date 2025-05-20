import { useCallback, useEffect, useState } from "react";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import ConfigurationSection from "./commons/ConfigurationSection";
import CheckBox from "./bases/CheckBox";

import userMenuAPI from "../features/user-menu//userMenuApi";

const MenuDisplaySetting = () => {
  const dispatch = useAppDispatch();
  const [updating, setUpdating] = useState<boolean>(false);
  const [userMenu, setUserMenu] = useState<any[]>([]);

  useEffect(() => {
    userMenuAPI.getUserMenu({}).then((res: any) => {
      setUserMenu(res.data);
    });
  }, []);

  const handleConfirmUpdate = useCallback(() => {
    setUpdating(true);
    const listStatus = userMenu.map((item) => {
      return item.status;
    });
    userMenuAPI
      .updateUserMenu({
        listStatus,
      })
      .then((res: any) => {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved.",
            type: "success",
          }),
        );
        setUpdating(false);
      });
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
      }),
    );
  }, [dispatch, userMenu, handleConfirmUpdate]);

  const changeStatus = (item: any) => {
    const newMenuUser = userMenu.map((menu: any) => {
      if (menu.id === item.id) {
        return { ...menu, status: !menu.status };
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
    >
      <div className="flex flex-row gap-8">
        {userMenu.map((item: any) => (
          <div key={item.id} className="flex items-center justify-between gap-2">
            <CheckBox checked={item.status} onClick={() => changeStatus(item)} />
            <div>{item.title}</div>
          </div>
        ))}
      </div>
    </ConfigurationSection>
  );
};

export default MenuDisplaySetting;
