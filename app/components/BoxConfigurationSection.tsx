import React, { useEffect, useCallback } from "react";
import classNames from "classnames";
import ConfigurationSection from "./commons/ConfigurationSection";
import Table, { IColumn } from "./commons/Table";
import DeleteIcon from "./icons/DeleteIcon";
import { Input } from "./bases/Input";
import ButtonAddNew from "./commons/ButtonAddNew";
import SelectBox from "./bases/SelectBox";
import { useAppSelector, useAppDispatch } from "../hooks/common";
import {
  IBoxConfiguration,
  boxActions,
  boxAsyncActions,
} from "../features/configuration/boxConfigurationSlice";
import { convertArrayType } from "../utils/array";
import Tooltip from "./bases/Tooltip";
import WarningIcon from "./icons/WarningIcon";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { formatCommaNumber, deFormatCommaNumber } from "../utils/number";
import TooltipWrapper from "./TooltipWrapper";
import TimeSelect from "./commons/TimeSelect";

const ROW_ITEM_ID_PREFIX = "BOX";

const categories = [
  { label: "Hat", value: "0" },
  { label: "Glasses", value: "1" },
  { label: "Medicine", value: "2" },
  { label: "Ring", value: "3" },
];

const tokens = [
  { label: "FLKZ", value: "1" },
  { label: "EP", value: "0" },
];

const defaultBoxType: IBoxConfiguration = {
  itemType: "",
  levelUnlock: "",
  weight: "",
  openingTime: "",
  openingCost: "",
  costToken: "",
};

const BoxConfigurationSection: React.FC = () => {
  const dispatch = useAppDispatch();
  const { boxList, errorIndex, duplicateIndex, level, errorFields } = useAppSelector(
    (state) => state.boxConfiguration,
  );

  const getLevels = useCallback(
    (type: string) => {
      switch (type) {
        case "0":
          return level.hat;
        case "1":
          return level.glass;
        case "2":
          return level.clothes;
        case "3":
          return level.ring;
        default:
          return [];
      }
    },
    [level],
  );

  const getValidateValue = useCallback((key: keyof IBoxConfiguration, value: string | number) => {
    switch (key) {
      case "weight":
      case "openingTime":
        if (Number(value) < 1 || isNaN(Number(value))) {
          return "";
        } else if (!String(value).match(/^\d{0,4}$/)) {
          return formatCommaNumber(String(value).slice(0, 4));
        } else return formatCommaNumber(value);
      case "openingCost":
        if (!value || isNaN(Number(value))) {
          return String(value).slice(0, -1);
        } else if (!String(value).match(/^(\d{0,4})(\.\d{0,2})?$/)) {
          return Number(value) % 1 != 0
            ? formatCommaNumber(Math.trunc(Number(value) * 100) / 100)
            : formatCommaNumber(String(value).slice(0, 4));
        } else return formatCommaNumber(value);
      default:
        return value;
    }
  }, []);

  const handleChangeConfiguration = useCallback(
    (rowIndex: number, keyToChange: keyof IBoxConfiguration, newValue: string | number) => {
      const newBoxList = convertArrayType(
        boxList,
        rowIndex,
        keyToChange,
        getValidateValue(keyToChange, newValue),
      );
      dispatch(boxActions.handleChangeConfiguration({ boxList: newBoxList, rowIndex }));
      dispatch(boxActions.setBoxConfigurations(newBoxList));
    },
    [dispatch, boxList, getValidateValue],
  );

  const fetchLevels = useCallback(() => {
    categories.forEach((item) => {
      dispatch(boxAsyncActions.getLevelByCategory(item.value));
    });
  }, [dispatch]);

  const handleBlurConfiguration = useCallback(
    (rowIndex: number, keyToChange: keyof IBoxConfiguration, newValue: string | number) => {
      const newBoxList = convertArrayType(
        boxList,
        rowIndex,
        keyToChange,
        Number(deFormatCommaNumber(newValue)).toString(),
      );
      dispatch(boxActions.handleChangeConfiguration({ boxList: newBoxList, rowIndex }));
      dispatch(boxActions.setBoxConfigurations(newBoxList));
    },
    [dispatch, boxList],
  );

  useEffect(() => {
    if (errorFields.length === 0) return;

    const element = document.querySelector(
      `[data-id="${ROW_ITEM_ID_PREFIX}${errorFields[0]?.rowIndex}"]`,
    );
    element?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }, [errorFields]);

  const columns: Array<IColumn<IBoxConfiguration>> = [
    {
      title: "",
      dataIndex: "itemType",
      render: (text, _, index) => (
        <div data-id={`${ROW_ITEM_ID_PREFIX}${index}`}>Box type {Number(index) + 1}</div>
      ),
      displayError: (index) => errorIndex.includes(index),
      width: "10%",
    },
    {
      title: "Category",
      dataIndex: "itemType",
      render: (text, _, index) => (
        <TooltipWrapper
          message={
            errorFields[0]?.rowIndex === index && errorFields[0]?.key === "itemType"
              ? "This field is required"
              : ""
          }
        >
          <SelectBox
            options={categories}
            defaultValue={text}
            onChange={(value) => handleChangeConfiguration(index || 0, "itemType", String(value))}
            customClassName={classNames({
              "border-err":
                errorFields[0]?.rowIndex === index && errorFields[0]?.key === "itemType",
            })}
          />
        </TooltipWrapper>
      ),
      displayError: (index) => errorIndex.includes(index),
    },
    {
      title: "Level",
      dataIndex: "levelUnlock",
      render: (text, record, index) => (
        <TooltipWrapper
          message={
            errorFields[0]?.rowIndex === index && errorFields[0]?.key === "levelUnlock"
              ? "This field is required"
              : ""
          }
        >
          <SelectBox
            options={getLevels(record?.itemType || "")}
            defaultValue={text}
            onChange={(value) =>
              handleChangeConfiguration(index || 0, "levelUnlock", Number(value))
            }
            customClassName={classNames({
              "border-err":
                errorFields[0]?.rowIndex === index && errorFields[0]?.key === "levelUnlock",
            })}
          />
        </TooltipWrapper>
      ),
      displayError: (index) => errorIndex.includes(index),
    },
    {
      title: "Weight",
      dataIndex: "weight",
      render: (text, _, index) => (
        <TooltipWrapper
          message={
            errorFields[0]?.rowIndex === index && errorFields[0]?.key === "weight"
              ? "This field is required"
              : ""
          }
        >
          <Input
            className={classNames(
              "input-sm input-border w-[75px] justify-center text-center text-[#171717]/90",
              {
                "border-err":
                  errorFields[0]?.rowIndex === index && errorFields[0]?.key === "weight",
              },
            )}
            value={formatCommaNumber(deFormatCommaNumber(text || ""))}
            onChange={(e) =>
              handleChangeConfiguration(index || 0, "weight", deFormatCommaNumber(e.target.value))
            }
            onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
          />
        </TooltipWrapper>
      ),
      displayError: (index) => errorIndex.includes(index),
    },
    {
      title: "Opening time",
      dataIndex: "openingTime",
      render: (text, record, index) => (
        <div className="flex items-center gap-x-2">
          <TooltipWrapper
            message={
              errorFields[0]?.rowIndex === index && errorFields[0]?.key === "openingTime"
                ? "This field is required"
                : ""
            }
          >
            <Input
              className={classNames(
                "input-sm input-border w-[75px] justify-center text-center text-[#171717]/90",
                {
                  "border-err":
                    errorFields[0]?.rowIndex === index && errorFields[0]?.key === "openingTime",
                },
              )}
              value={formatCommaNumber(deFormatCommaNumber(text || ""))}
              onChange={(e) =>
                handleChangeConfiguration(
                  index || 0,
                  "openingTime",
                  deFormatCommaNumber(e.target.value),
                )
              }
              onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
            />
          </TooltipWrapper>
          <TimeSelect
            defaultValue={record && record.openingTimeType}
            onChangeHandler={(value) =>
              handleChangeConfiguration(index || 0, "openingTimeType", String(value))
            }
          />
        </div>
      ),
      displayError: (index) => errorIndex.includes(index),
    },
    {
      title: "Opening cost",
      render: (_, record, index) => (
        <div className="flex items-center gap-x-2">
          <TooltipWrapper
            message={
              errorFields[0]?.rowIndex === index && errorFields[0]?.key === "openingCost"
                ? "This field is required"
                : ""
            }
          >
            <Input
              className={classNames(
                "input-sm input-border w-[75px] justify-center text-center text-[#171717]/90",
                {
                  "border-err":
                    errorFields[0]?.rowIndex === index && errorFields[0]?.key === "openingCost",
                },
              )}
              value={formatCommaNumber(deFormatCommaNumber(String(record?.openingCost)))}
              onChange={(e) =>
                handleChangeConfiguration(
                  index || 0,
                  "openingCost",
                  deFormatCommaNumber(e.target.value),
                )
              }
              onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
              onBlur={(e) =>
                handleBlurConfiguration(
                  index || 0,
                  "openingCost",
                  deFormatCommaNumber(e.target.value),
                )
              }
            />
          </TooltipWrapper>
          <TooltipWrapper
            message={
              errorFields[0]?.rowIndex === index && errorFields[0]?.key === "costToken"
                ? "This field is required"
                : ""
            }
          >
            <SelectBox
              options={tokens}
              defaultValue={record?.costToken}
              onChange={(value) =>
                handleChangeConfiguration(index || 0, "costToken", String(value))
              }
              customClassName={classNames({
                "border-err":
                  errorFields[0]?.rowIndex === index && errorFields[0]?.key === "costToken",
              })}
            />
          </TooltipWrapper>
        </div>
      ),
      displayError: (index) => errorIndex.includes(index),
    },
    {
      title: "",
      render: (_, record, index) => (
        <div
          className={classNames("flex px-3 gap-x-4 items-center justify-end", {
            "justify-between": errorIndex.includes(index),
          })}
        >
          {errorIndex.includes(index) && (
            <Tooltip
              message={
                duplicateIndex[index?.toString() as string]
                  ? `This box type is the same as the one in line ${duplicateIndex[
                      index?.toString() as string
                    ]
                      .map((item) => item + 1)
                      .toString()}.`
                  : ""
              }
              position="center"
              className="min-w-[120px] !text-[#DC413A]/90 !bg-[#FBECEB]"
              suffixClassName="!bg-[#FBECEB]"
            >
              <WarningIcon className="fill-[#DC413A] !w-auto" />
            </Tooltip>
          )}
          <div
            className="cursor-pointer h-5 opacity-30"
            onClick={() => handleOpenModalDeleteConfiguration(record?.id || 0, index || 0)}
          >
            <DeleteIcon className="fill-[#171717] !w-auto" />
          </div>
        </div>
      ),
      displayError: (index) => errorIndex.includes(index),
      width: "5%",
    },
  ];

  const handleAddBoxConfiguration = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      dispatch(boxActions.addBoxConfiguration(defaultBoxType));
    },
    [dispatch],
  );

  const handleUpdateBoxConfigurations = useCallback(() => {
    const params = [...boxList].map((item) => {
      const checkLevel = getLevels(item.itemType || "");
      return {
        ...item,
        levelUnlock: checkLevel.find((lev) => lev.value === item.levelUnlock)
          ? item.levelUnlock
          : "",
        weight: item.weight ? Number(deFormatCommaNumber(item.weight)) : "",
        openingTime: item.openingTime ? Number(deFormatCommaNumber(item.openingTime)) : "",
        openingCost:
          String(item.openingCost).length > 0
            ? Number(deFormatCommaNumber(item.openingCost as string))
            : "",
      };
    });
    dispatch(boxAsyncActions.updateBoxConfigurations(params));
  }, [dispatch, boxList, getLevels]);

  const handleDeleteBoxConfiguration = useCallback(
    (idBox: number, index: number) => {
      const newArr = [...boxList];
      newArr.splice(index, 1);

      if (errorIndex.includes(index)) {
        dispatch(
          boxActions.setErrorIndex(
            errorIndex
              .filter((item) => item !== index)
              .map((item) => (item && item > index ? item - 1 : item)),
          ),
        );
      } else if (!errorIndex.includes(index)) {
        dispatch(
          boxActions.setErrorIndex(
            errorIndex.map((item) => (item && item > index ? item - 1 : item)),
          ),
        );
      }

      if (idBox) {
        dispatch(boxAsyncActions.deleteBoxConfigurations({ idBox }));
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Deleted successfully",
            description: "The record has been deleted successfully.",
            type: "success",
          }),
        );
      }

      dispatch(boxActions.setErrorFields([]));
      dispatch(boxActions.setBoxConfigurations(newArr));
    },
    [dispatch, boxList, errorIndex],
  );

  const handleOpenModalDeleteConfiguration = useCallback(
    (idBox: number, index: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure want to delete this record?",
          onActionHandler: () => handleDeleteBoxConfiguration(idBox, index),
          confirmText: "Delete",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, handleDeleteBoxConfiguration],
  );

  useEffect(() => {
    dispatch(boxAsyncActions.getBoxConfigurations());
    fetchLevels();
  }, [dispatch, fetchLevels]);

  useEffect(() => {
    if (boxList.length === 0) return;

    const element = document.querySelector(
      `[data-id="${ROW_ITEM_ID_PREFIX}${boxList.length - 1}"]`,
    );
    element?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }, [boxList.length]);

  const renderAddBoxTypeButton = () => (
    <ButtonAddNew onClick={handleAddBoxConfiguration}>Add box type</ButtonAddNew>
  );

  return (
    <ConfigurationSection
      title="Gift Box Configuration"
      onUpdateBtnClickedHandler={handleUpdateBoxConfigurations}
      additionalActionNode={renderAddBoxTypeButton()}
      disableSubmit={errorIndex.length > 0}
      isButtonUpdate={true}
    >
      <div className="max-h-[60vh] overflow-auto scrollbar-thin">
        <Table columns={columns} data={boxList} showPagination={false} displayIndexNumber={false} />
      </div>
    </ConfigurationSection>
  );
};

export default BoxConfigurationSection;
