import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { NUMBER_OF_ROWS } from "../config/decentralize";
import {
  menuManagementActions,
  menuManagementAsyncActions,
} from "../features/admin/menuManagementSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import CheckBox from "./bases/CheckBox";
import RadioButton from "./bases/RadioButton";
import LoadingIcon from "./icons/LoadingIcon";
import { ROLE_ADMIN, STATUS } from "../utils/enum";
import useAuth from "../features/auth/hooks/useAuth";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";

const MenuManagementComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { menuManagement, statusMenu, adminRole, adminInfo, bMenuUpdating } = useAppSelector(
    (state) => state.menuManagement
  );

  // const [selectAll, setSelectAll] = useState<boolean>(true);
  const selectAll = useMemo(() => {
    // Check if all menus in menuManagement are active
    if (menuManagement.length === 0) return false;
    return menuManagement.every((menu) => {
      const statusItem = statusMenu.find((item) => item.menuId === menu.id);
      return statusItem?.status === STATUS.ACTIVE;
    });
  }, [statusMenu, menuManagement]);
  const { adminId, role } = router.query;

  const handleChangeChecked = useCallback(
    (menuId: number) => {
      dispatch(menuManagementActions.setStatusMenu(menuId));
    },
    [dispatch]
  );

  const handleClickCancel = useCallback(() => {
    router.push("/admin-management/admin-list");
  }, [router]);

  const handleClickConfirm = useCallback(async () => {
    if (!adminId) return;
    if (adminInfo)
      await dispatch(
        menuManagementAsyncActions.updateRoleAdmin({
          adminId: Number(adminId),
          role: adminRole,
        })
      );
    dispatch(
      toastMessageActions.addToastMessage({
        title: "Successfully",
        description: "Permissions updated successfully",
        type: "success",
      })
    );
    await dispatch(
      menuManagementAsyncActions.updateStatusMenu({ adminId: Number(adminId), menus: statusMenu })
    );
    dispatch(menuManagementAsyncActions.fetchMenuManagement());
    dispatch(menuManagementAsyncActions.fetchStatusMenuById(Number(adminId)));
    dispatch(menuManagementAsyncActions.fetchAdminInfoById(Number(adminId)));

    if (user?.id && Number(adminId) === user?.id) {
      dispatch(menuManagementAsyncActions.fetchMenuAllowAdminAccess(`${user.id}`));
      dispatch(menuManagementAsyncActions.fetLanguagesSupport());
    }
  }, [dispatch, menuManagement, adminId, statusMenu, adminInfo, adminRole]);

  const handleChangeAdminRole = useCallback(
    (role: string | null) => {
      if (!role) return;
      dispatch(menuManagementActions.setAdminRole(role as ROLE_ADMIN));
    },
    [dispatch]
  );

  const handleClickSelectAll = useCallback(() => {
    dispatch(menuManagementActions.setSelectAll(selectAll ? false : true));
  }, [dispatch, selectAll]);

  useEffect(() => {
    if (!adminId) return;
    dispatch(menuManagementAsyncActions.fetchMenuManagement());
    dispatch(menuManagementAsyncActions.fetchStatusMenuById(Number(adminId)));
    dispatch(menuManagementAsyncActions.fetchAdminInfoById(Number(adminId)));
  }, [dispatch, adminId]);

  useEffect(() => {
    if (!role) return;
    dispatch(menuManagementActions.setAdminRole(role as ROLE_ADMIN));
  }, [dispatch, role]);

  const isActive = (id: number) => {
    return statusMenu.find((item) => item.menuId === id)?.status === STATUS.ACTIVE;
  };
  return (
    <div className="grid grid-cols-none grid-rows-[150px_1fr]">
      <div className="flex flex-col gap-5 items-start justify-center px-9">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-start text-left">
          Menu Management
        </div>
        <div className="flex flex-row gap-3">
          <RadioButton
            checked={adminRole === ROLE_ADMIN.SUPPER_ADMIN}
            data-value={ROLE_ADMIN.SUPPER_ADMIN}
            onClick={(e) => handleChangeAdminRole(e.currentTarget.getAttribute("data-value"))}
          >
            Super Admin
          </RadioButton>
          <RadioButton
            checked={adminRole === ROLE_ADMIN.ADMIN}
            data-value={ROLE_ADMIN.ADMIN}
            onClick={(e) => handleChangeAdminRole(e.currentTarget.getAttribute("data-value"))}
          >
            Admin
          </RadioButton>
        </div>
        <div
          className="flex flex-row gap-2 items-center justify-start cursor-pointer"
          onClick={handleClickSelectAll}
        >
          <CheckBox checked={selectAll} onClick={handleClickSelectAll} />
          Select All
        </div>
      </div>
      <div className="px-9">
        {bMenuUpdating === "pending" ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : (
          <div className="w-full min-w-[1196px]">
            <div
              className="w-full mt-6 grid grid-cols-2 grid-flow-col border-t-[2px] border-l-[2px]"
              style={{
                gridTemplateRows: `repeat(${NUMBER_OF_ROWS}, minmax(0, 1fr))`,
              }}
            >
              {menuManagement.map((item, index) => (
                <div
                  className="grid grid-cols-[5fr_5fr_1fr] border-b-[2px]"
                  key={`listPage${index}`}
                >
                  <div className="p-3 border-r-2">{item.parentLabel}</div>
                  <div className="p-3 border-r-2">{item.label}</div>
                  <div className="p-3 border-r-2 flex items-center justify-center">
                    <CheckBox
                      checked={isActive(item.id)}
                      onClick={() => handleChangeChecked(item.id)}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="w-full my-6 flex items-center justify-center gap-3">
              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg min-h-[40px] text-sm"
                onClick={handleClickCancel}
              >
                Cancel
              </Button>
              <Button
                className="btn btn-green-primary px-3 py-[10px] rounded-lg min-h-[40px] text-sm"
                onClick={handleClickConfirm}
              >
                Confirm
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuManagementComponent;
