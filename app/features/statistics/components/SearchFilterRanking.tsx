import { Button } from "@/app/components/bases/Button";
import SelectBox, { TOption } from "@/app/components/bases/SelectBox";
import SearchTerm from "@/app/components/commons/SearchTerm";
import { useAppSelector } from "@/app/hooks/common";
import { COMICS_TYPE, DAY, SEARCH_TYPE, SERIES } from "@/app/utils/enum";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import { useCallback, useEffect, useMemo } from "react";
import useLanguage from "../../admin/useLanguage";
import useGenre from "../../content/genre/useGenre";
import { comicsType, dayOptions, seriesOption } from "../helper";
import statisticsAPI from "../statisticsAPI";
import { IContentStatsRankingDataRequest } from "../types";
import useStatistics from "../useStatistics";
import DatePicker from "@/app/components/commons/DatePicker";
import { DATEPICKER_FROM, DATEPICKER_TO, END_DATE, START_DATE } from "@/app/constants/constant";

const SearchFilterRanking = () => {
  const { rankingStatsFilter, updateRankingFilter, fetchContentStatRankingList } = useStatistics();
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const { genres, fetchGenreList } = useGenre();
  const genreOptions = useMemo(() => {
    return [
      { label: "All", value: undefined },
      ...genres.map((genre) => ({
        label: genre.name,
        value: genre.id,
      })),
    ];
  }, [genres]);

  useEffect(() => {
    getLanguage();
  }, [getLanguage]);

  const fetchUserList = useCallback(
    async (searchText: string) => {
      const keyword = searchText.trim();
      if (!keyword) {
        return {
          total: 0,
          data: [],
        };
      }
      try {
        const searchParams =
          rankingStatsFilter.searchBy === "title" ? { title: keyword } : { author: keyword };
        const params = removeEmptyElementFromObj({
          startDate: rankingStatsFilter.startDate,
          endDate: rankingStatsFilter.endDate,
          type: rankingStatsFilter.type,
          series: rankingStatsFilter.series,
          genre: rankingStatsFilter.genre.id,
          day: rankingStatsFilter.day,
          language: rankingStatsFilter.language,
          ...searchParams,
        });
        const res = await statisticsAPI.fetchContentRankingStats(params);
        return {
          total: Number(res.data.data.total),
          data: res.data.data.data.map((item) => {
            switch (rankingStatsFilter.searchBy) {
              case "author":
                return item.author || null;
              case "title":
                return item.title || null;
              default:
                return null;
            }
          }),
        };
      } catch {
        return null;
      }
    },
    [rankingStatsFilter]
  );

  // const handleBlurInput = useCallback(
  //   (value: string | number, keyToChange: keyof IRankingStatsFilter) => {
  //     let datePicked = value;
  //     if (
  //       (keyToChange === "fromDate" || keyToChange === "toDate") &&
  //       moment(datePicked).valueOf() > moment().valueOf()
  //     ) {
  //       datePicked = moment().format("YYYY-MM-DD");
  //       updateRankingFilter({
  //         ...filter,
  //         [keyToChange]: datePicked,
  //       });
  //     }
  //     if (
  //       (keyToChange === "fromDate" &&
  //         (!rankingStatsFilter.toDate || moment(datePicked).valueOf() > moment(rankingStatsFilter.toDate).valueOf())) ||
  //       (keyToChange === "toDate" &&
  //         moment(datePicked).valueOf() < moment(rankingStatsFilter.fromDate).valueOf())
  //     )
  //       updateRankingFilter({
  //         fromDate: String(datePicked),
  //         toDate: String(datePicked),
  //       });
  //   },
  //   [filter]
  // );

  const handleSearch = useCallback(
    (params?: Partial<IContentStatsRankingDataRequest>) => {
      const searchParam =
        rankingStatsFilter.search && rankingStatsFilter.search.trim()
          ? rankingStatsFilter.searchBy === "title"
            ? { title: rankingStatsFilter.search }
            : { author: rankingStatsFilter.search }
          : {};
      const searchParams = removeEmptyElementFromObj({
        startDate: rankingStatsFilter.startDate,
        endDate: rankingStatsFilter.endDate,
        language: rankingStatsFilter.language,
        type: rankingStatsFilter.type,
        series: rankingStatsFilter.series,
        ...searchParam,
        genre: rankingStatsFilter.genre.id,
        day: rankingStatsFilter.day,
        ...params,
      });

      fetchContentStatRankingList(searchParams);
    },
    [fetchContentStatRankingList, rankingStatsFilter]
  );

  const convertKeyToChange = useCallback((key: string) => {
    switch (key) {
      case DATEPICKER_FROM:
        return START_DATE;
      case DATEPICKER_TO:
        return END_DATE;
      default:
        return key;
    }
  }, []);

  const handleChangeFilter = useCallback(
    (value: string, keyToChange: string, isArrow?: boolean) => {
      // Map DatePicker keys to ranking filter keys
      const key = convertKeyToChange(keyToChange);
      updateRankingFilter({
        [key]: value,
      });
    },
    [updateRankingFilter]
  );

  useEffect(() => {
    fetchGenreList();
  }, [fetchGenreList]);

  useEffect(() => {
    handleSearch();
  }, [rankingStatsFilter.startDate, rankingStatsFilter.endDate, rankingStatsFilter.language]);

  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex items-center">
        <div>Select Month</div>

        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeFilter as any}
          handleBlurDate={handleChangeFilter as any}
          from={rankingStatsFilter.startDate}
          to={rankingStatsFilter.endDate}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          hadBothMonthAndDate={false}
          arrowForDate={true}
        />
      </div>
      <div className="flex flex-row flex-wrap items-center justify-between gap-5">
        <div className="flex flex-row flex-wrap items-center gap-4">
          <SelectBox
            defaultValue={rankingStatsFilter.language}
            options={[
              { label: "All", value: "all" },
              ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
            ]}
            onChange={(value) => updateRankingFilter?.({ language: value as string })}
            customClassName="text-[14px] w-[200px]"
            placeholder="Language"
          />
          <SelectBox
            defaultValue={rankingStatsFilter.type}
            options={comicsType as TOption[]}
            onChange={(value) => updateRankingFilter({ type: value as COMICS_TYPE })}
            customClassName="text-[14px] w-auto"
          />
          <SelectBox
            defaultValue={rankingStatsFilter.series}
            options={seriesOption as TOption[]}
            onChange={(value) => updateRankingFilter({ series: value as SERIES })}
            customClassName="text-[14px] w-auto"
          />
          <SelectBox
            defaultValue={rankingStatsFilter.genre.id}
            options={genreOptions as TOption[]}
            onChange={(value) =>
              updateRankingFilter({
                genre: {
                  id: value as number,
                  name: genreOptions.find((item) => item.value === value)?.label || "",
                },
              })
            }
            customClassName="text-[14px] w-auto"
          />
          <SelectBox
            defaultValue={rankingStatsFilter.day}
            options={dayOptions as TOption[]}
            onChange={(value) =>
              updateRankingFilter({
                day: value as DAY,
              })
            }
            customClassName="text-[14px] w-auto"
            placeholder="Day"
          />
          <SelectBox
            defaultValue={rankingStatsFilter.searchBy}
            options={[
              { label: "Author Name", value: SEARCH_TYPE.AUTHOR },
              { label: "Title", value: SEARCH_TYPE.TITLE },
            ]}
            onChange={(value) => updateRankingFilter({ searchBy: value as SEARCH_TYPE })}
            customClassName="text-[14px] w-auto min-w-[120px]"
          />
        </div>
        <div className="flex flex-row flex-wrap items-center gap-4">
          <SearchTerm
            handleChangeInput={(value) => updateRankingFilter({ search: value })}
            filters={rankingStatsFilter}
            callbackApi={fetchUserList}
            placeHolder={rankingStatsFilter.searchBy.toUpperCase()}
            defaultValue={rankingStatsFilter.search}
          />
          <Button className="btn btn-primary btn-md" onClick={() => handleSearch()}>
            Search
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SearchFilterRanking;
