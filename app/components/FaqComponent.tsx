import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { DEFAULT_PAGE_LIMIT } from "../constants/constant";
import Table, { IColumn } from "./commons/Table";
import moment from "moment";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { faqActions, faqAsyncActions } from "../features/customerService/faqSlice";
import faqAPI, { IFiltersFAQ, TFaq } from "../features/customerService/faqAPI";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { modalSliceActions } from "../features/modal/modal";
import { categoriesAsyncActions } from "../features/customerService/categoriesSlice";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import SearchTerm from "./commons/SearchTerm";
import { Button } from "./bases/Button";
import { removeEmptyElementFromObj } from "../utils/utils";
import { TDatePicker } from "./UserActivityTrackingComponent";

const FAQComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { listFaq, bDeleting, loading, filters } = useAppSelector((state) => state.faq);
  const { categoriesList } = useAppSelector((state) => state.categories);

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

  const [faqToDelete, setFaqToDelete] = useState<number[]>([]);

  const handleChecked = useCallback(
    (listChecked: boolean[]) => {
      const listIdActive: number[] = [];
      listChecked.map((item, index) => {
        if (item) {
          listIdActive.push(listFaq[index].id);
        }
        return;
      });
      setFaqToDelete(listIdActive);
    },
    [listFaq],
  );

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

  const column: IColumn<TFaq>[] = [
    {
      title: "Category",
      dataIndex: "customerServiceCategory",
      sortable: false,
      render: (text, item) => {
        if (
          !item?.customerServiceCategory ||
          (listFilterActiveStatusCategory.length > 0 &&
            listFilterActiveStatusCategory.findIndex(
              (ele) => ele.id === item.customerServiceCategoryId,
            ) === -1)
        )
          return <pre className="font-primary text-center">-</pre>;
        return (
          <pre className="font-primary text-center">
            {listFilterActiveStatusCategory.length > 0
              ? item.customerServiceCategory.title
              : "Preparing"}
          </pre>
        );
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      sortable: false,
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        return (
          <pre
            className="font-primary text-center cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[25vw]"
            title={text?.toString()}
            onClick={() => {
              router.push(`/customer-service/faq/detail?id=${item?.id}`);
            }}
          >
            {text as string}
          </pre>
        );
      },
    },
    {
      title: "Name",
      dataIndex: "name",
      sortable: false,
      render: (text) => {
        return <pre className="font-primary text-center">{text as string}</pre>;
      },
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      render: (text) => {
        return (
          <pre className="font-primary text-center">
            {moment(String(text)).format("YYYY-MM-DD HH:mm:ss")}
          </pre>
        );
      },
    },
    {
      title: "Views",
      dataIndex: "views",
      sortable: false,
      render: (text) => {
        return <pre className="font-primary text-center">{text as string}</pre>;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        return <pre className="font-primary text-center capitalize">{text as string}</pre>;
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        faqActions.setFilter({
          ...filters,
          page,
        }),
      );
    },
    [dispatch, filters],
  );

  const handleChangeItemPerPage = useCallback(
    (take: number, page: number) => {
      dispatch(
        faqActions.setFilter({
          ...filters,
          page,
          take,
        }),
      );
    },
    [dispatch, filters],
  );

  const handleDeleteFaq = useCallback(async () => {
    dispatch(faqActions.setLoading(true));
    await dispatch(faqAsyncActions.deleteFaq({ ids: faqToDelete }));
    await dispatch(faqAsyncActions.fetchPostList({ type: "faq" }));
  }, [dispatch, faqToDelete]);

  const handleBtnClick = useCallback(
    (key: string) => {
      switch (key) {
        case "New post":
          router.push("/customer-service/faq/registration");
          break;

        case "Delete":
          if (faqToDelete && faqToDelete.length > 0) {
            dispatch(
              modalSliceActions.addToQueue({
                type: "popup/confirm",
                content: "Are you sure you want to delete this record?",
                confirmText: "Delete",
                onActionHandler: () => handleDeleteFaq(),
                customClassnameContent: "font-bold text-[#171717]",
              }),
            );
          }
          break;
      }
    },
    [router, dispatch, handleDeleteFaq, faqToDelete],
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersFAQ) => {
      dispatch(faqActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [filters, dispatch],
  );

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
          }),
        );
    },
    [filters, dispatch],
  );

  const handleClickSearch = useCallback(async () => {
    try {
      const cloneFilters = {
        ...filters,
        categoryId: filters.categoryId === -1 ? "" : filters.categoryId,
      };
      const params = removeEmptyElementFromObj({ ...cloneFilters });
      delete params.totalPage;
      delete params.page;
      delete params.take;
      dispatch(
        faqAsyncActions.fetchPostList({
          ...params,
          type: "faq",
        }),
      );
    } catch (error) {
      return;
    }
  }, [dispatch, filters]);

  const fetchSuggestList = useCallback(async () => {
    try {
      const res = await faqAPI.getPostList({
        search: filters.search,
        type: "faq",
        categoryId: filters.categoryId === -1 ? "" : filters.categoryId.toString(),
      });
      return {
        total: res.data.length,
        data: res.data.map((item) => {
          return item.title;
        }),
      };
    } catch (error) {
      return null;
    }
  }, [filters]);

  useEffect(() => {
    dispatch(faqActions.setLoading(true));
    dispatch(faqAsyncActions.fetchPostList({ type: "faq" }));
    dispatch(categoriesAsyncActions.fetchCategoriesList());
  }, [dispatch]);

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        }),
      );
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(faqActions.resetDeleting());
  }, [dispatch, bDeleting]);

  useEffect(() => {
    return () => {
      dispatch(faqActions.resetState());
    };
  }, [dispatch]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center">
        Admin {">"} Customer Service {">"} FAQ
      </div>
      <div>
        <div className="relative flex flex-col border-t gap-5">
          <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">FAQ List</p>
          <div className="px-12 gap-12 flex flex-row mb-8">
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={filters.fromTime}
              min={fromDatePicker.minDate}
              max={fromDatePicker.maxDate}
              onChange={(e) => handleChangeFilters(e.target.value, "fromTime")}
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
              onChange={(e) => handleChangeFilters(e.target.value, "toTime")}
              onBlur={(e) => handleBlurInput(e.target.value, "toTime")}
              placeholder={filters.fromTime ? "" : "To"}
              required={true}
            />
            <SelectBox
              defaultValue={filters.categoryId}
              options={listSearchBy}
              onChange={(value) => handleChangeFilters(value, "categoryId")}
              customClassName="text-[14px]"
            />
            <SearchTerm
              handleChangeInput={(value) => handleChangeFilters(value, "search")}
              placeHolder="Title"
              defaultValue={filters.search}
              callbackApi={fetchSuggestList}
              handleEnterSearch={handleClickSearch}
            />
            <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
              Search
            </Button>
          </div>
        </div>
        <div className="row-span-2 border-t pt-4">
          <Table
            displayCheckbox
            displayIndexNumberWithoutFilter={true}
            isRevertIndexNumber={true}
            columns={column}
            data={listFaq}
            displayIndexNumber={false}
            handleChangePage={handleChangePage}
            filter={filters}
            handleChangeItemPerPage={handleChangeItemPerPage}
            isDisplayHeaderCenter
            handleChecked={handleChecked}
            listBtnCheckbox={["New post", "Delete"]}
            handleClickBtnCheckbox={handleBtnClick}
            showPagination={false}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default FAQComponent;
