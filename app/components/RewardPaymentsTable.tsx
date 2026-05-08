import classNames from "classnames";
import { useCallback, useEffect } from "react";
import {
  IRewardPayments,
  TMisstionReferral,
  referalManagingActions,
  referralManagingAsyncActions,
} from "../features/configuration/referralManagingSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Table, { IColumn } from "./commons/Table";

const listToken = [
  { label: "FLKZ", value: "1" },
  { label: "EP", value: "0" },
];

const RewardPaymentsTable = () => {
  const dispatch = useAppDispatch();
  const { rewardPayments, originRewardPayments } = useAppSelector(
    (state) => state.referralManaging,
  );

  const convertMissionName = useCallback((missionValue: TMisstionReferral) => {
    switch (missionValue) {
      case "signup_for_toothree":
        return "Sign-up for TOO3";
      case "signup_for_toomics":
        return "Sign-up for Toomics";
      case "first_earning":
        return "First Earning";
      default:
        "-";
    }
  }, []);

  const getValidateValue = useCallback(
    (keyToChange: keyof IRewardPayments, value: string | number) => {
      switch (keyToChange) {
        case "reward":
          if (!value || isNaN(Number(value))) return String(value).slice(0, -1);
          else if (!String(value).match(/^(\d{0,4})(\.\d{0,2})?$/))
            return Number(value) % 1 !== 0
              ? Math.trunc(Number(value) * 100) / 100
              : String(value).slice(0, 4);
          else return value;
        default:
          return value;
      }
    },
    [],
  );

  const columns: IColumn<IRewardPayments>[] = [
    {
      title: "Mission No",
      render: (_text, _item, index) => {
        return <>{index === 0 ? "Mission 1" : index === 1 ? "Mission 2" : "Mission 3"}</>;
      },
    },
    {
      title: "Mission",
      dataIndex: "mission",
      render: (text) => {
        if (!text) return "-";
        return <>{convertMissionName(text as TMisstionReferral)}</>;
      },
    },
    {
      title: "Token",
      dataIndex: "token",
      render: (text, item, index) => {
        if (!text) return "-";
        return (
          <SelectBox
            options={listToken}
            defaultValue={text}
            onChange={(value) => {
              handleChangeRewardPaymentsState(value, "token", item, Number(index));
            }}
          />
        );
      },
    },
    {
      title: "Mission Reward",
      dataIndex: "reward",
      render: (_text, item, index) => {
        return (
          <Input
            className="input-sm input-border w-fit text-center"
            value={item?.reward}
            onChange={(e) =>
              handleChangeRewardPaymentsState(e.target.value, "reward", item, Number(index))
            }
            onBlur={(e) =>
              handleBlurRewardPaymentsState(e.target.value, "reward", item, Number(index))
            }
            onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
          />
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (text, item, index) => {
        if (!text) return "-";
        return (
          <Button
            className={classNames("capitalize btn btn-md px-6", {
              "btn-primary": text === "active",
              "btn-third": text === "inactive",
            })}
            onClick={() =>
              handleChangeRewardPaymentsState(
                item?.status === "active" ? "inactive" : "active",
                "status",
                item,
                Number(index),
              )
            }
          >
            {text}
          </Button>
        );
      },
    },
  ];

  const handleChangeRewardPaymentsState = useCallback(
    (
      value: string | number,
      keyToChange: keyof IRewardPayments,
      item: IRewardPayments | undefined,
      index: number,
    ) => {
      if (isNaN(index) || !item) return;
      if (keyToChange !== "status")
        dispatch(
          referalManagingActions.setRewardPayments({
            ...item,
            [keyToChange]: getValidateValue(keyToChange, value),
            index,
          }),
        );
      else {
        const params = [...rewardPayments];
        params[index] = {
          ...item,
          status: item?.status === "active" ? "inactive" : "active",
        };
        dispatch(referralManagingAsyncActions.updateRewardPaymentsConfig(params));
      }
    },
    [dispatch, getValidateValue, rewardPayments],
  );

  const handleBlurRewardPaymentsState = useCallback(
    (
      value: string | number,
      keyToChange: keyof IRewardPayments,
      item: IRewardPayments | undefined,
      index: number,
    ) => {
      if (isNaN(index) || !item) return;
      dispatch(
        referalManagingActions.setRewardPayments({
          ...item,
          [keyToChange]:
            keyToChange === "reward" && (value === "" || Number(value) >= 10000000)
              ? originRewardPayments[index][keyToChange] || ""
              : value || originRewardPayments[index][keyToChange],
        }),
      );
    },
    [dispatch, originRewardPayments],
  );

  useEffect(() => {
    dispatch(referralManagingAsyncActions.fetchRewardPaymentsConfig(undefined));
  }, [dispatch]);

  return (
    <div className="flex flex-col items-stretch max-h-[60vh] ">
      <div id="categories-table" className="overflow-scroll scrollbar-thin m-0 p-0">
        <Table
          columns={columns}
          data={rewardPayments}
          isDisplayHeaderCenter
          isNeedMargin={false}
          customDisplayData="flex flex-row items-center justify-center"
          showPagination={false}
        />
      </div>
    </div>
  );
};

export default RewardPaymentsTable;
