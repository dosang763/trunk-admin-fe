import cn from "classnames";
import React, { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertArrayType } from "../utils/array";
import { Input } from "./bases/Input";
import { formatCommaNumber, deFormatCommaNumber } from "../utils/number";
import { DECIMAL_REGEX, INTEGER_REGEX, isEmpty, isEqualZero } from "../utils/validate";
import {
  itemConfigurationActions,
  itemConfigurationAsyncActions,
} from "../features/configuration/itemConfigurationSlice";
import SelectBox from "./bases/SelectBox";
import { renderNameBasedOnItemType } from "../utils/text";
import { isItemConfigurationAttributeKey } from "../classes/ItemConfiguration";
import { modalSliceActions } from "../features/modal/modal";
import TrashIcon from "./icons/TrashIcon";
import OpenFolderIcon from "./icons/OpenFolderIcon";

function ItemConfigurationTable() {
  const dispatch = useAppDispatch();
  const { list, itemType, firstUpdateList } = useAppSelector((state) => state.itemConfiguration);

  const validateInputItemConfiguration = useCallback(
    (value: string | number, type: string | null) => {
      if (type === "decimal") {
        return value.toString().match(DECIMAL_REGEX);
      }
      return value.toString().match(INTEGER_REGEX);
    },
    [],
  );

  const renderText = useCallback(() => {
    return renderNameBasedOnItemType(itemType);
  }, [itemType]);

  const onChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const textType = target.getAttribute("data-type" || "");
      const isPreventZero = target.getAttribute("data-preventzero" || "");
      const value = deFormatCommaNumber(target.value);

      if (isPreventZero && isEqualZero(value)) return;

      if (isNaN(index) || !isItemConfigurationAttributeKey(key)) return;
      if (!validateInputItemConfiguration(value, textType)) return;
      //convert arraytype
      const newList = convertArrayType(list, index, key, value);
      dispatch(itemConfigurationActions.setItemConfiguration(newList));
    },
    [dispatch, list, validateInputItemConfiguration],
  );

  const onInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const minimumValue = target.getAttribute("data-minimum" || "");
      const maximumValue = target.getAttribute("data-maximum");
      const isBackToPreviousValue = target.getAttribute("data-backtoprevious");

      const value = isEmpty(target.value) ? "" : parseFloat(deFormatCommaNumber(target.value));

      if (isNaN(index) || !isItemConfigurationAttributeKey(key)) return;
      let newList = convertArrayType(list, index, key, value);

      //If min > max -> update max = min
      if (maximumValue && Number(value) > Number(maximumValue)) {
        const maximumKey = key.replace("minimum", "maximum");
        if (!isItemConfigurationAttributeKey(maximumKey)) return;
        const updateMaximumValueEqualMinimumValue = convertArrayType(
          newList,
          index,
          maximumKey,
          value,
        );
        newList = updateMaximumValueEqualMinimumValue;
      }
      //If max < min or empty  -> update max = min
      if (minimumValue && (Number(value) < Number(minimumValue) || isEmpty(value))) {
        newList = convertArrayType(list, index, key, minimumValue);
      }
      if (isBackToPreviousValue && isEmpty(value) && index < firstUpdateList.length - 1) {
        newList = convertArrayType(list, index, key, firstUpdateList[index][key]);
      }

      dispatch(itemConfigurationActions.setItemConfiguration(newList));
    },
    [dispatch, firstUpdateList, list],
  );

  const onSelectedHandler = useCallback(
    (index: number, key: string, value: string | number) => {
      if (!isItemConfigurationAttributeKey(key)) return;
      const newList = convertArrayType(list, index, key, value);
      dispatch(itemConfigurationActions.setItemConfiguration(newList));
    },
    [dispatch, list],
  );

  const onOpenedIconHandler = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/upload-images",
          title: "Image storage ",
          propsState: index,
        }),
      );
    },
    [dispatch],
  );

  const onDeletedIconHandler = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      const id = target.getAttribute("data-id") || "";
      const findObjectBasedOnId = list.find((it) => it.id === Number(id));

      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-delete-item",
          content: "Are you sure you want to delete this record?",
          propsState: {
            id,
            itemType: findObjectBasedOnId?.itemType,
            level: findObjectBasedOnId?.level,
          },
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, list],
  );

  useEffect(() => {
    dispatch(itemConfigurationAsyncActions.fetchItemConfiguration(itemType));
  }, [dispatch, itemType]);

  return (
    <div
      id="items-table"
      className="flex flex-col items-stretch border rounded-xl max-h-[60vh] overflow-auto scrollbar-thin"
    >
      <div className=" text-sm font-semibold text-[#171717]/50 ">
        <div className="grid grid-cols-items-col px-7 bg-[#171717]/[0.03] ">
          <div className="py-3  ">Level</div>
          <div className="py-3">Minimum Bonus</div>
          <div className="py-3">Maximum Bonus</div>
          <div className="py-3">Upgrade cost to next level</div>
        </div>

        {list.map((it, i) => {
          return (
            <div
              key={it.id}
              className="grid grid-cols-items-col px-7 gap-[1px] text-base col-span-4 text-[#171717]/90  border-b border-b-[#171717]/10 last:border-b-0"
            >
              <div className={cn("py-3 flex  items-center  ")}>{i + 1}</div>

              <div className="py-3 flex gap-2 items-center">
                <Input
                  onBlur={onInputBluredHandler}
                  onChange={onChangedHandler}
                  data-index={i}
                  data-preventzero={true}
                  data-key={"minimumBonus"}
                  data-minimum={1}
                  data-maximum={it.maximumBonus}
                  value={formatCommaNumber(it.minimumBonus)}
                  className="input-sm input-border w-[95px] justify-center text-center"
                />
                <p>{renderText()}</p>
              </div>
              <div className="py-3 flex gap-2 items-center">
                <Input
                  onBlur={onInputBluredHandler}
                  onChange={onChangedHandler}
                  data-index={i}
                  data-preventzero={true}
                  data-key={"maximumBonus"}
                  data-minimum={it.minimumBonus}
                  value={formatCommaNumber(it.maximumBonus)}
                  className="input-sm input-border w-[95px] justify-center text-center"
                />
                <p>{renderText()}</p>
              </div>
              <div className="py-3 flex gap-2 items-center">
                {i < list.length - 1 && (
                  <div className="flex gap-2">
                    <Input
                      onBlur={onInputBluredHandler}
                      data-index={i}
                      data-type="decimal"
                      data-key={"upgradeCost"}
                      data-backtoprevious={true}
                      data-maximum={it.upgradeCost}
                      onChange={onChangedHandler}
                      value={formatCommaNumber(it.upgradeCost)}
                      className="input-sm input-border w-[95px] justify-center text-center"
                    />
                    <SelectBox
                      allowBlank
                      defaultValue={it.costToken}
                      onChange={(value) => {
                        onSelectedHandler(i, "costToken", value);
                      }}
                      options={[
                        { label: "EP", value: "0" },
                        { label: "FLKZ", value: "1" },
                      ]}
                    />
                  </div>
                )}
                <div className="flex items-center gap-7 ml-auto">
                  <div
                    data-index={i}
                    onClick={onOpenedIconHandler}
                    className="w-[20px] h-[20px] justify-self-end"
                  >
                    <OpenFolderIcon />
                  </div>
                  {i === list.length - 1 && list.length > 1 && (
                    <div
                      data-id={it.id}
                      onClick={onDeletedIconHandler}
                      className="w-[20px] h-[20px]"
                    >
                      <TrashIcon />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ItemConfigurationTable;
