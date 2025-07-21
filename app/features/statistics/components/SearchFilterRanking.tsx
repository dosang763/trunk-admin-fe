import { useCallback, useEffect, useMemo } from "react";
import moment from "moment";
import SelectBox from "@/app/components/bases/SelectBox";
import SearchTerm from "@/app/components/commons/SearchTerm";
import { Button } from "@/app/components/bases/Button";
import { TDatePicker } from "@/app/components/UserActivityTrackingComponent";
import useStatistics from "../useStatistics";
import useLanguage from "../../admin/useLanguage";
import { IRankingStatsFilter } from "../statisticsSlice";
import { comicsType, seriesOption } from "../helper";
import { COMICS_TYPE, SERIES } from "@/app/utils/enum";
import useGenre from "../../content/genre/useGenre";

interface ISearchFilterRankingProps {
  // filter: IRankingStatsFilter;
  // onChangeFilters?: (value: string | number, keyToChange: keyof IRankingStatsFilter) => void;
  // onSearch?: () => void;
}

const SearchFilterRanking = ({}: ISearchFilterRankingProps) => {
  const { rankingStatsFilter: filter, updateRankingFilter: updateFilter } = useStatistics();
  const { languageManagementList, getLanguage } = useLanguage();
  const { genres } = useGenre();

  const genreOptions = useMemo(() => {
    return [
      { label: "All", value: -1 },
      ...genres.map((genre) => ({
        label: genre.name,
        value: genre.id,
      })),
    ];
  }, [genres]);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filter.toDate ? moment(filter.toDate).valueOf() : moment().valueOf(),
      maxDate: filter.toDate
        ? moment(filter.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filter]);
  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filter.fromDate).valueOf(),
      minDate: moment(filter.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filter]);

  useEffect(() => {
    getLanguage();
  }, [getLanguage]);

  const fetchUserList = useCallback(async () => {
    // try {
    //   const params = removeEmptyElementFromObj({
    //     search: filter.search,
    //     page: 1,
    //     limit: filter.size,
    //     userType: filter.user === "all" ? "" : filter.user,
    //     platform: filter.platform === "all" ? "" : filter.platform,
    //     dateFieldFilter: filter.date_type === "all" ? "" : filter.date_type,
    //     dateFieldFilterStart: filter.fromDate,
    //     dateFieldFilterEnd: filter.toDate,
    //   });
    //   const res = await userAPI.getUserList({ ...params });
    //   return {
    //     total: Number(res.data.data.total),
    //     data: res.data.data.data.map((item) => {
    //       switch (filter.searchBy) {
    //         case "id":
    //           return item.email || null;
    //         case "ref":
    //           return item.ref;
    //         case "signUpIp":
    //           return item.signUpIp;
    //         case "recentIp":
    //           return item.lastSignInDate || null;
    //         default:
    //           return null;
    //       }
    //     }),
    //     social: {} as any,
    //     // social: filter.searchBy === "id" && res.data.data.map((item) => item.social),
    //   };
    // } catch {
    //   return null;
    // }

    return null;
  }, [filter]);

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IRankingStatsFilter) => {
      let datePicked = value;
      if (
        (keyToChange === "fromDate" || keyToChange === "toDate") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        updateFilter({
          ...filter,
          [keyToChange]: datePicked,
        });
      }
      if (
        (keyToChange === "fromDate" &&
          (!filter.toDate || moment(datePicked).valueOf() > moment(filter.toDate).valueOf())) ||
        (keyToChange === "toDate" &&
          moment(datePicked).valueOf() < moment(filter.fromDate).valueOf())
      )
        updateFilter({
          fromDate: String(datePicked),
          toDate: String(datePicked),
        });
    },
    [filter]
  );

  return (
    <div className="flex flex-row flex-wrap items-center justify-between gap-5">
      <div className="flex flex-row flex-wrap items-center gap-4">
        <SelectBox
          defaultValue={filter.language}
          options={[{ value: "All", id: -1 }, ...languageManagementList].map((i) => ({
            label: i.value,
            value: i.id,
          }))}
          onChange={(value) => updateFilter?.({ language: value as number })}
          customClassName="text-[14px] w-[200px]"
          placeholder="Language"
        />
        <SelectBox
          defaultValue={filter.type}
          options={comicsType}
          onChange={(value) => updateFilter({ type: value as COMICS_TYPE })}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.series}
          options={seriesOption}
          onChange={(value) => updateFilter({ series: value as SERIES })}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.genre}
          options={genreOptions}
          onChange={(value) => updateFilter({ genre: value as number })}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.exclusivity}
          options={[]}
          onChange={(value) => updateFilter({ exclusivity: value as string })}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.searchBy}
          options={[{ label: "Author Name", value: "author" }]}
          onChange={(value) => updateFilter({ searchBy: value as "author" })}
          customClassName="text-[14px] w-auto min-w-[120px]"
          placeholder="Title"
        />
      </div>
      <div className="flex flex-row flex-wrap items-center gap-4">
        <SearchTerm
          handleChangeInput={(value) => updateFilter({ search: value })}
          filters={filter}
          callbackApi={fetchUserList}
          placeHolder={filter.searchBy.toUpperCase()}
          defaultValue={filter.search}
          // handleEnterSearch={onSearch}
        />
        <Button className="btn btn-primary btn-md">Search</Button>
      </div>
    </div>
  );
};

export default SearchFilterRanking;
