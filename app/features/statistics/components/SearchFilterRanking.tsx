import { Button } from "@/app/components/bases/Button";
import SelectBox, { TOption } from "@/app/components/bases/SelectBox";
import DatePicker from "@/app/components/commons/DatePicker";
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

const SearchFilterRanking = () => {
  const {
    rankingStatsFilter: filter,
    updateRankingFilter,
    fetchContentStatRankingList,
  } = useStatistics();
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

  const fetchUserList = useCallback(async (searchText: string) => {
    const keyword = searchText.trim();
    if (!keyword) {
      return {
        total: 0,
        data: [],
      };
    }
    try {
      const searchParams =
        filter.searchBy === "title"
          ? { title: keyword }
          : { author: keyword };
      const params = removeEmptyElementFromObj({
        startDate: filter.fromDate,
        endDate: filter.toDate,
        type: filter.type,
        series: filter.series,
        genre: filter.genre.name,
        day: filter.day,
        ...searchParams,
      });
      const res = await statisticsAPI.fetchContentRankingStats(params);
      return {
        total: Number(res.data.data.total),
        data: res.data.data.data.map((item) => {
          switch (filter.searchBy) {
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
  }, [filter]);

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
  //         (!filter.toDate || moment(datePicked).valueOf() > moment(filter.toDate).valueOf())) ||
  //       (keyToChange === "toDate" &&
  //         moment(datePicked).valueOf() < moment(filter.fromDate).valueOf())
  //     )
  //       updateRankingFilter({
  //         fromDate: String(datePicked),
  //         toDate: String(datePicked),
  //       });
  //   },
  //   [filter]
  // );

  const handleChangeDate = useCallback(
    (data: { from?: string; to?: string }, isArrow?: boolean) => {
      updateRankingFilter({
        fromDate: data.from,
        toDate: data.to,
      });
      if (isArrow) {
        handleSearch({
          startDate: data.from,
          endDate: data.to,
        });
      }
    },
    [updateRankingFilter]
  );

  const handleSearch = useCallback(
    (params?: Partial<IContentStatsRankingDataRequest>) => {
      const searchParam = filter.search && filter.search.trim()
        ? (filter.searchBy === "title" 
          ? { title: filter.search }
          : { author: filter.search })
        : {};
      const searchParams = removeEmptyElementFromObj({
        startDate: filter.fromDate,
        endDate: filter.toDate,
        type: filter.type,
        series: filter.series,
        ...searchParam,
        genre: filter.genre.name,
        day: filter.day,
        ...params,
      });

      fetchContentStatRankingList(searchParams);
    },
    [fetchContentStatRankingList, filter]
  );

  useEffect(() => {
    fetchGenreList();
  }, [fetchGenreList]);

  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex items-center">
        <div>Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate as any}
          handleBlurDate={handleChangeDate as any}
          from={filter.fromDate}
          to={filter.toDate}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          arrowForDate={filter.fromDate === filter.toDate}
        />
      </div>
      <div className="flex flex-row flex-wrap items-center justify-between gap-5">
        <div className="flex flex-row flex-wrap items-center gap-4">
          <SelectBox
            defaultValue={filter.language}
            options={[
              { label: "All", value: -1 },
              ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
            ]}
            onChange={(value) => updateRankingFilter?.({ language: value as number })}
            customClassName="text-[14px] w-[200px]"
            placeholder="Language"
          />
          <SelectBox
            defaultValue={filter.type}
            options={comicsType as TOption[]}
            onChange={(value) => updateRankingFilter({ type: value as COMICS_TYPE })}
            customClassName="text-[14px] w-auto"
          />
          <SelectBox
            defaultValue={filter.series}
            options={seriesOption as TOption[]}
            onChange={(value) => updateRankingFilter({ series: value as SERIES })}
            customClassName="text-[14px] w-auto"
          />
          <SelectBox
            defaultValue={filter.genre.id}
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
            defaultValue={filter.day}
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
            defaultValue={filter.searchBy}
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
            filters={filter}
            callbackApi={fetchUserList}
            placeHolder={filter.searchBy.toUpperCase()}
            defaultValue={filter.search}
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
