import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import SearchTerm from "@/app/components/commons/SearchTerm";
import { useCallback, useEffect, useMemo } from "react";
import { faqActions } from "../faqSlice";
import faqAPI, { IFiltersFAQ } from "../faqAPI";
import { TDatePicker } from "@/app/components/UserActivityTrackingComponent";
import moment from "moment";
import { useAppDispatch } from "@/app/hooks/common";
import useCategories from "../../useCategories";
import useFAQ from "../useFAQ";
import { useRouter } from "next/router";

const SearchFilter = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { filters, updateFilters, fetchFaqList, setIsLoading } = useFAQ();
  const { categoriesList, fetchCategoriesList } = useCategories();

  const listFilterActiveStatusCategory = useMemo(() => {
    return categoriesList.filter((ele) => ele.status);
  }, [categoriesList]);
  const listSearchBy = useMemo(() => {
    const list = listFilterActiveStatusCategory.map((ele) => {
      return {
        label: ele.title,
        value: ele.id,
      };
    });
    list.unshift({
      value: -1,
      label: "Category",
    });
    return [...list];
  }, [listFilterActiveStatusCategory]);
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

  const handleClickSearch = useCallback(async () => {
    setIsLoading(true);
    await fetchFaqList();
    setIsLoading(false);
  }, [fetchFaqList, setIsLoading]);
  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IFiltersFAQ) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(faqActions.setFilter({ ...filters, [keyToChange]: datePicked }));
      }
      if (
        (keyToChange === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          faqActions.setFilter({
            ...filters,
            fromTime: String(datePicked),
            toTime: String(datePicked),
          })
        );
    },
    [filters, dispatch]
  );
  const fetchSuggestList = useCallback(async () => {
    try {
      const res = await faqAPI.getPostList({
        search: filters.search,
        categoryId: filters.categoryId === -1 ? undefined : filters.categoryId,
      });
      return {
        total: res.data.data.total,
        data: res.data.data.data.map((item) => {
          return item.title;
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  const handleCategoryChange = useCallback(
    (value: string | number) => {
      updateFilters({ categoryId: Number(value) });
      setIsLoading(true);
      fetchFaqList({
        categoryId: Number(value),
        page: 1,
      } as any).finally(() => {
        setIsLoading(false);
      });
    },
    [updateFilters, fetchFaqList, setIsLoading]
  );

  useEffect(() => {
    fetchCategoriesList();
  }, [fetchCategoriesList]);

  const handleCategoryManagement = useCallback(() => {
    router.push("/customer-service/faq/category-management");
  }, [router]);

  return (
    <div className="relative flex flex-col gap-5">
      <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">FAQ List</p>
      <div className="px-12 gap-5 flex flex-row">
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filters.fromTime}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => updateFilters({ fromTime: e.target.value })}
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
          onChange={(e) => updateFilters({ toTime: e.target.value })}
          onBlur={(e) => handleBlurInput(e.target.value, "toTime")}
          placeholder={filters.fromTime ? "" : "To"}
          required={true}
        />
        <SelectBox
          defaultValue={filters.categoryId}
          options={listSearchBy}
          onChange={handleCategoryChange}
          customClassName="text-[14px] min-w-[150px] max-w-[200px] w-full"
        />
        <SearchTerm
          handleChangeInput={(value) => updateFilters({ search: value })}
          placeHolder="Title"
          defaultValue={filters.search}
          callbackApi={fetchSuggestList}
          handleEnterSearch={handleClickSearch}
        />
        <Button className="btn btn-primary btn-md max-w-[120px] w-full" onClick={handleClickSearch}>
          Search
        </Button>
        <Button
          className="btn btn-primary btn-md w-full max-w-[240px]"
          onClick={handleCategoryManagement}
        >
          Category Manager
        </Button>
      </div>
    </div>
  );
};

export default SearchFilter;
