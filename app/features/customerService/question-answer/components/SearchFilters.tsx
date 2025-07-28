import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import SearchTerm from "@/app/components/commons/SearchTerm";
import moment from "moment";
import { useCallback, useMemo } from "react";
import { TQuestionAndAnswerFilters } from "../questionAndAnswerSlice";
import { TDatePicker } from "@/app/components/pages/comics-management/type";
import { searchByOptions, statusOption, typeOfSubmittedDateOptions } from "../helper";
import questionAndAnswerAPI from "../questionAndAnswerAPI";
import useQuestionAndAnswer from "../useQuestionAndAnswer";
import classNames from "classnames";
import { STATUS } from "@/app/utils/enum";
import useModal from "@/app/features/modal/useModal";

const SearchFilters = () => {
  const { filters, isReplyAuto, updateFilter, fetchQuestionAndAnswer } = useQuestionAndAnswer();
  const { openModal } = useModal();
  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filters.toTime ? moment(filters.toTime).valueOf() : moment().valueOf(),
      maxDate: filters.toTime
        ? moment(filters.toTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.fromTime).valueOf(),
      minDate: moment(filters.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);
  const handleBlurInput = useCallback(
    (value: string | number, key: keyof TQuestionAndAnswerFilters) => {
      let datePicked = value;
      if (
        (key === "fromTime" || key === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        updateFilter({ [key]: datePicked });
      }
      if (
        (key === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (key === "toTime" && moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        updateFilter({
          fromTime: String(datePicked),
          toTime: String(datePicked),
        });
    },
    [filters, updateFilter]
  );
  const handleClickToggleAutoReply = useCallback(async () => {
    if (isReplyAuto === STATUS.ACTIVE) {
      // await dispatch(
      //   otherStatAsyncActions.updateOtherStat({
      //     defaultReadTime: parseInt(deFormatCommaNumber(otherStat.defaultReadTime)),
      //     reduceTimePerFocus: parseFloat(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
      //     // reduceTimePerFocus: parseInt(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
      //     refillStaminCost: parseFloat(deFormatCommaNumber(otherStat.refillStaminCost)),
      //     increasePerTime: parseInt(deFormatCommaNumber(otherStat.increasePerTime)),
      //     intervalMinutes: parseInt(deFormatCommaNumber(otherStat.intervalMinutes)),
      //     refillHpCost: parseFloat(deFormatCommaNumber(otherStat.refillHpCost)),
      //     tokenRefillHp: otherStat.tokenRefillHp,
      //     fromNumberNft: parseInt(deFormatCommaNumber(otherStat.fromNumberNft)),
      //     rateDecayHp1: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp1)),
      //     rateDecayHp2: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp2)),
      //     rateDecayHp3: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp3)),
      //     enduranceEffect: parseFloat(deFormatCommaNumber(otherStat.enduranceEffect)),
      //     defaultLuckRate: parseFloat(deFormatCommaNumber(otherStat.defaultLuckRate)),
      //     pointOfLuck: parseFloat(deFormatCommaNumber(otherStat.pointOfLuck)),
      //     qaAutoReplyContent: otherStat.qaAutoReplyContent,
      //     qaAutoReplyStatus: "inactive",
      //   })
      // );
      // await dispatch(otherStatAsyncActions.fetchOtherStat());
    } else {
      openModal({ type: "popup/automated-reply" });
    }
  }, [openModal]);
  const handleSearch = useCallback(() => {
    fetchQuestionAndAnswer({
      page: 1,
    });
  }, [fetchQuestionAndAnswer, updateFilter]);

  const fetchSuggestList = useCallback(async () => {
    try {
      const params = { ...filters };
      delete params.total;
      const res = await questionAndAnswerAPI.fetchQuestionAndAnswer(params);
      return {
        total: res.data.data.total,
        data: res.data.data.data.map((item) => {
          switch (filters.searchType) {
            case "title":
              return item.title;
            case "description":
              return item.description;
            case "id":
              return item.user.email;
            case "handler":
              return item.res[0].admin.username;

            default:
              return null;
          }
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  return (
    <div>
      <div className="flex flex-row items-center justify-between mb-4">
        <h3 className="font-bold text-[#171717]/90 w-full text-[18px] pl-[24px] underline">
          Q&A List
        </h3>
      </div>
      <div className="flex gap-5 items-center px-[48px]">
        <SelectBox
          options={typeOfSubmittedDateOptions}
          customClassName="w-fit text-[14px]"
          defaultValue={filters.dateType}
          onChange={(value) => updateFilter({ dateType: value })}
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filters.fromTime}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => updateFilter({ fromTime: e.target.value })}
          onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
          placeholder="From"
          required={true}
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filters.toTime}
          min={toDatePicker.minDate}
          max={toDatePicker.maxDate}
          onChange={(e) => updateFilter({ toTime: e.target.value })}
          onBlur={(e) => handleBlurInput(e.target.value, "toTime")}
          placeholder={filters.fromTime ? "" : "To"}
          required={true}
        />
      </div>
      <div className="relative flex items-center px-[48px] mt-5 gap-5">
        <SelectBox
          options={statusOption}
          customClassName="w-full max-w-[316px] text-[14px]"
          defaultValue={filters.status}
          onChange={(value) => updateFilter({ status: value })}
        />
        <SelectBox
          options={searchByOptions}
          customClassName="w-full max-w-[316px] text-[14px]"
          defaultValue={filters.searchType}
          onChange={(value) => updateFilter({ searchType: value })}
        />
        <SearchTerm
          handleChangeInput={(value) => updateFilter({ keyword: value })}
          placeHolder={filters.searchType}
          defaultValue={filters.keyword}
          callbackApi={fetchSuggestList}
          //   handleEnterSearch={handleGetData}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
        <Button
          className={classNames("ml-auto font-input px-3 py-[10px] rounded-lg right-2 btn-third", {
            "btn-primary": isReplyAuto === STATUS.INACTIVE,
            "btn-third": isReplyAuto === STATUS.ACTIVE,
          })}
          onClick={handleClickToggleAutoReply}
        >
          Automated Reply {isReplyAuto === STATUS.INACTIVE ? "Off" : "On"}
        </Button>
      </div>
    </div>
  );
};

export default SearchFilters;
