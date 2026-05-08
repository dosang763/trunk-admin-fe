import React, { useCallback, useEffect } from "react";
import SelectBox from "./bases/SelectBox";
import { Input } from "./bases/Input";
import classNames from "classnames";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  badgeConfigurationActions,
  badgeConfigurationAsyncActions,
} from "../features/configuration/badgeConfigurationSlice";
import { isBadgeListKey } from "../classes/BadgeList";
import { convertArrayType } from "../utils/array";
import ImageBadgeConfiguation from "./ImageBadgeConfiguation";
import TrashIcon from "./icons/TrashIcon";
import TooltipWrapper from "./TooltipWrapper";
import { modalSliceActions } from "../features/modal/modal";
import { DECIMAL_REGEX, INTEGER_REGEX, isEmpty, isEqualZero } from "../utils/validate";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";

function BadgeConfigurationTable(): React.ReactElement {
  const dispatch = useAppDispatch();
  const { list, error } = useAppSelector((state) => state.badgeConfiguration);

  const validateInputBadgeList = useCallback((value: string | number, type: string | null) => {
    if (type === "decimal") {
      return value.toString().match(DECIMAL_REGEX);
    }
    if (type === "text") {
      return value.toString().trim().length < 31;
    }
    return value.toString().match(INTEGER_REGEX);
  }, []);

  const onInputChangedHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const getID = target.getAttribute("data-id") || "";
      const id = isNaN(Number(getID)) ? getID : parseInt(getID);
      const key = target.getAttribute("data-key") || "";
      const textType = target.getAttribute("data-type" || "");
      const isPreventZero = target.getAttribute("data-preventzero" || "");
      const value = deFormatCommaNumber(target.value).slice(0, 30);
      const maximum = parseInt(target.getAttribute("data-maximum") || "");

      //Reset Error
      if (id === error.id && key === error.field) {
        dispatch(badgeConfigurationActions.resetErrorBadge());
      }

      if (isPreventZero && isEqualZero(value)) return;
      if (Number(value) > maximum) return;
      if (!isBadgeListKey(key) || !validateInputBadgeList(value, textType)) return;
      if (isNaN(index)) return;
      //convert arraytype
      const newList = convertArrayType(list, index, key, value);
      dispatch(badgeConfigurationActions.setBadgeList(newList));
    },
    [dispatch, error.field, error.id, list, validateInputBadgeList],
  );

  const onInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const index = parseInt(target.getAttribute("data-index") || "");
      const key = target.getAttribute("data-key") || "";
      const value = isEmpty(target.value) ? "" : parseFloat(deFormatCommaNumber(target.value));

      if (isNaN(index) || !isBadgeListKey(key)) return;
      const newList = convertArrayType(list, index, key, value);

      dispatch(badgeConfigurationActions.setBadgeList(newList));
    },
    [dispatch, list],
  );

  const onSelectedHandler = useCallback(
    (index: number, idInput: string | number | undefined, key: string, value: string | number) => {
      const id = isNaN(Number(idInput)) ? idInput : Number(idInput);
      if (!isBadgeListKey(key)) return;

      if (id === error.id && key === error.field) {
        dispatch(badgeConfigurationActions.resetErrorBadge());
      }
      const newList = convertArrayType(list, index, key, value);
      dispatch(badgeConfigurationActions.setBadgeList(newList));
    },
    [dispatch, error.field, error.id, list],
  );

  const onClickedTrashIconHadnler = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const id = e.currentTarget.getAttribute("data-id") || "";

      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-delete-badge",
          content: "Are you sure you want to delete this record?",
          propsState: {
            id,
          },
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch],
  );

  const onNameInputBluredHandler = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const getID = target.getAttribute("data-id") || "";
      const id = isNaN(Number(getID)) ? getID : parseInt(getID);
      const name = target.value;
      if (!name) return;

      const indexDuplicatedName = list
        .map((it, index) => ({ ...it, index }))
        .find((it) => it.id !== id && it.name.trim().toLowerCase() === name.trim().toLowerCase());

      if (indexDuplicatedName) {
        dispatch(
          badgeConfigurationActions.setErrBadge({
            id,
            field: "name",
            message: `This badge name is the same as the one in line ${
              indexDuplicatedName.index + 1
            }`,
          }),
        );
      }
    },
    [dispatch, list],
  );

  useEffect(() => {
    dispatch(badgeConfigurationAsyncActions.fetchBadgeList());
  }, [dispatch]);

  useEffect(() => {
    if (!error.id) return;

    const element = document.querySelector(`[data-id="${error.id}"]`);
    element?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  }, [error]);
  return (
    <div className="flex flex-col items-stretch border rounded-xl max-h-[60vh] ">
      <div id="badge-table" className="overflow-scroll  scrollbar-thin pl-10 -ml-10">
        <div className="grid grid-cols-badge-col text-sm font-semibold bg-[#171717]/[0.03] text-[#171717]/50 px-5  ">
          <div className="py-2">Image</div>
          <div className="py-2">Name</div>
          <div className="py-2">Requirement</div>
          <div className="py-2">Benefit</div>
          <div className="py-2">Claim cost</div>
        </div>
        {list.map((it, i) => {
          return (
            <div key={it.id} className="grid grid-cols-badge-col px-5 py-5 font-semibold ">
              <div className="flex items-center justify-center w-[48px] h-[52px]">
                <TooltipWrapper
                  message={error.id === it.id && error.field === "imageUrl" ? error.message : ""}
                >
                  <ImageBadgeConfiguation id={it.id ? it.id : ""} src={it.imageUrl} />
                </TooltipWrapper>
              </div>
              <div className="flex items-center gap-2">
                <TooltipWrapper
                  message={error.id === it.id && error.field === "name" ? error.message : ""}
                >
                  <Input
                    onChange={onInputChangedHandler}
                    onBlur={onNameInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-type="text"
                    data-key="name"
                    value={it.name}
                    className={classNames("input-sm input-border max-w-[200px]", {
                      "border-err": error.id === it.id && error.field === "name",
                    })}
                  />
                </TooltipWrapper>
              </div>
              <div className="flex items-center gap-2">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "requirementAmount" ? error.message : ""
                  }
                >
                  <Input
                    onChange={onInputChangedHandler}
                    data-id={it.id}
                    data-index={i}
                    data-key="requirementAmount"
                    value={formatCommaNumber(it.requirementAmount)}
                    className={classNames("input-sm input-border w-[70px] text-center  ", {
                      "border-err": error.id === it.id && error.field === "requirementAmount",
                    })}
                  />
                </TooltipWrapper>

                <div className="w-[180px]">
                  <TooltipWrapper
                    message={
                      error.id === it.id && error.field === "requirementType" ? error.message : ""
                    }
                  >
                    <SelectBox
                      disabled={!!Number(it?.id?.toString())}
                      defaultValue={it.requirementType}
                      onChange={(value) => {
                        onSelectedHandler(i, it.id, "requirementType", value);
                      }}
                      options={[
                        { label: "Episodes Read", value: "episodes_read" },
                        { label: "Minutes Read", value: "minutes_read" },
                      ]}
                      customClassName={classNames({
                        "border-err": error.id === it.id && error.field === "requirementType",
                      })}
                    />
                  </TooltipWrapper>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TooltipWrapper
                  message={
                    error.id === it.id && error.field === "benefitAmount" ? error.message : ""
                  }
                >
                  <Input
                    onChange={onInputChangedHandler}
                    onBlur={onInputBluredHandler}
                    data-id={it.id}
                    data-index={i}
                    data-preventzero={true}
                    data-maximum="100"
                    data-key="benefitAmount"
                    value={formatCommaNumber(it.benefitAmount)}
                    className={classNames("input-sm input-border w-[70px] text-center", {
                      "border-err": error.id === it.id && error.field === "benefitAmount",
                    })}
                  />
                </TooltipWrapper>
                <p>% bonus</p>
                <div className="w-[180px]">
                  <TooltipWrapper
                    message={
                      error.id === it.id && error.field === "benefitType" ? error.message : ""
                    }
                  >
                    <SelectBox
                      defaultValue={it.benefitType}
                      onChange={(value) => {
                        onSelectedHandler(i, it.id, "benefitType", value);
                      }}
                      options={[
                        { label: "Daily earning", value: "daily_earning" },
                        { label: "Episodes limit", value: "r2e_episode" },
                      ]}
                      customClassName={classNames({
                        "border-err": error.id === it.id && error.field === "benefitType",
                      })}
                    />
                  </TooltipWrapper>
                </div>
              </div>
              <div className="flex items-center justify-between ">
                <div className="flex items-center gap-2 justify-between">
                  <TooltipWrapper
                    message={error.id === it.id && error.field === "claimCost" ? error.message : ""}
                  >
                    <Input
                      onChange={onInputChangedHandler}
                      onBlur={onInputBluredHandler}
                      data-id={it.id}
                      data-index={i}
                      data-key="claimCost"
                      data-type="decimal"
                      value={formatCommaNumber(it.claimCost)}
                      className={classNames("input-sm input-border w-[95px] text-center", {
                        "border-err": error.id === it.id && error.field === "claimCost",
                      })}
                    />
                  </TooltipWrapper>
                  <div className="w-[180px]">
                    <TooltipWrapper
                      message={
                        error.id === it.id && error.field === "costToken" ? error.message : ""
                      }
                    >
                      <SelectBox
                        defaultValue={it.costToken}
                        onChange={(value) => {
                          onSelectedHandler(i, it.id, "costToken", value);
                        }}
                        options={[
                          { label: "EP", value: "0" },
                          { label: "FLKZ", value: "1" },
                        ]}
                        customClassName={classNames({
                          "border-err": error.id === it.id && error.field === "costToken",
                        })}
                      />
                    </TooltipWrapper>
                  </div>
                </div>

                <div
                  className="w-[21px] h-[20px]"
                  data-id={it.id}
                  data-index={i}
                  onClick={onClickedTrashIconHadnler}
                >
                  <TrashIcon />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BadgeConfigurationTable;
