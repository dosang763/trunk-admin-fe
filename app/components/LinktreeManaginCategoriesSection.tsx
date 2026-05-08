import { useCallback, useState } from "react";
import { linktreeConfigAsyncActions } from "../features/configuration/linktreeManagingCategoriesSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import LinktreeTable from "./LinktreeTable";
import ConfigurationSection from "./commons/ConfigurationSection";

const LinktreeManagingCategories = () => {
  const dispatch = useAppDispatch();
  const { linktreeStat } = useAppSelector((state) => state.linktree);
  const [updating, setUpdating] = useState<boolean>(false);

  const handleOnUpdateBtnClicked = useCallback(async () => {
    setUpdating(true);
    await dispatch(linktreeConfigAsyncActions.updateLinktreeConfiguration(linktreeStat));
    setUpdating(false);
  }, [dispatch, linktreeStat]);

  return (
    <ConfigurationSection
      title="Linktree Managing Categories"
      onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
      isButtonUpdate={true}
      isUpdating={updating}
    >
      <LinktreeTable />
    </ConfigurationSection>
  );
};

export default LinktreeManagingCategories;
