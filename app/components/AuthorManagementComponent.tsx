import React, { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import moment from "moment";
import {
  AuthorFilter,
  SearchBy,
  SearchPaymentStatus,
  authorActions,
  getAuthors,
} from "../features/content/author/authorSlice";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";
import { Input } from "./bases/Input";
import { AuthorInfo, AuthorParams } from "../features/content/author/authorType";
import Table, { IColumn } from "./commons/Table";
import { listLoginSNS } from "../constants/social";
import { formatIntBalance, shortenString } from "../utils/format";
import { useRouter } from "next/router";
import Tooltip from "./bases/Tooltip";
import { paymentFormatOptions } from "./pages/comics-management/ComicsManagementComponent";

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

const paymentStatusOptions = [
  {
    label: "Payment Status",
    value: SearchPaymentStatus.ALL,
  },
  {
    label: "Payment Request",
    value: SearchPaymentStatus.PAYMENT_REQUEST,
  },
  {
    label: "Payment Completed",
    value: SearchPaymentStatus.PAYMENT_COMPELETED,
  },
];

const searchOptions = [
  { label: "Author", value: SearchBy.AUTHOR },
  { label: "TOO3 Linked ID", value: SearchBy.TOOTHREE_LINKED_ID },
];

const AuthorManagementComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { searchFilter, authors, authorTotal } = useAppSelector((state) => state.author);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: moment(searchFilter.toTime).valueOf(),
      maxDate: moment(searchFilter.toTime).format("YYYY-MM-DD"),
    };
  }, [searchFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(searchFilter.fromTime).valueOf(),
      minDate: moment(searchFilter.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [searchFilter]);

  const transformSearchFilter = useCallback(() => {
    const transformFilter: AuthorParams = {
      ...searchFilter,
    };
    const removeEmtptyObject = removeEmptyElementFromObj(transformFilter);
    return removeEmtptyObject;
  }, [searchFilter]);

  const handleChangeFilters = useCallback(
    (key: keyof AuthorFilter, value: string | number) => {
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          [key]: value,
        })
      );
    },
    [dispatch, searchFilter]
  );

  const handleSearch = useCallback(() => {
    const transformFilter = transformSearchFilter();
    dispatch(getAuthors(transformFilter));
  }, [dispatch, transformSearchFilter]);

  useEffect(() => {
    return () => {
      dispatch(authorActions.resetState());
    };
  }, []);

  useEffect(() => {
    const transformFilter = transformSearchFilter();

    if (router.query.author) {
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          searchBy: SearchBy.AUTHOR,
          search: router.query.author as string,
          isSearchAbsolute: true,
        })
      );

      transformFilter.searchBy = SearchBy.AUTHOR;
      transformFilter.search = router.query.author as string;
      transformFilter.isSearchAbsolute = true;
    }
    dispatch(getAuthors(transformFilter));
  }, [router.query.author]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          page,
        })
      );
      const transformFilter = transformSearchFilter();
      dispatch(
        getAuthors({
          ...transformFilter,
          page,
        })
      );
    },
    [dispatch, searchFilter, transformSearchFilter]
  );

  const handleChangeSize = useCallback(
    (size: number) => {
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          take: size,
        })
      );
      const transformFilter = transformSearchFilter();
      dispatch(
        getAuthors({
          ...transformFilter,
          take: size,
        })
      );
    },
    [dispatch, searchFilter, transformSearchFilter]
  );

  const renderPaymentStatus = useCallback((item?: AuthorInfo) => {
    if (!item) return <></>;
    const { hasDone, hasPending } = item.paymentStatus;
    if (hasPending) {
      return <Button className="btn btn-md btn-primary w-full">Payment Request</Button>;
    } else if (hasDone) {
      return <Button className="btn btn-md btn-third w-full">Complete</Button>;
    } else {
      return (
        <Button className="btn btn-md bg-gray-500 text-white w-full" disabled>
          N/A
        </Button>
      );
    }
  }, []);

  const columns: Array<IColumn<AuthorInfo>> = [
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      width: "160px",
      render: (_, item) => <>{moment(item?.createdAt).format("YYYY.MM.DD HH:mm")}</>,
    },
    {
      title: "Author",
      dataIndex: "name",
      width: "150px",
      render: (text) => <>{text}</>,
    },
    {
      title: "TOO3 Linked ID",
      width: "150px",
      render: (_, item) => {
        if (!item?.user) return "-";
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {item?.user?.social && (
                <div
                  className={
                    listLoginSNS.find((ele) => ele.type === item.user?.social?.type)?.class
                  }
                >
                  {listLoginSNS.find((ele) => ele.type === item?.user?.social?.type)?.icon}
                </div>
              )}
            </div>
            <Tooltip
              message={(item?.user?.email as string) || (item?.user?.social?.socialId as string)}
              position="left"
            >
              <div>
                {shortenString(
                  (item?.user?.email as string) || (item?.user?.social?.socialId as string),
                  20
                )}
              </div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "Published Contents",
      width: "50px",
      render: (_, item) => (
        <div
          className="cursor-pointer"
          onClick={() =>
            router.push(
              {
                pathname: "/contents/comics-management",
                query: {
                  author: item?.name,
                },
              },
              "/contents/comics-management"
            )
          }
        >
          {item?.dataStatistic?.countComics || 0}
        </div>
      ),
    },
    {
      title: "Views",
      width: "50px",
      render: (_, item) => <>{item?.dataStatistic?.views || 0}</>,
    },
    {
      title: "Purchases",
      width: "50px",
      render: (_, item) => <>{item?.dataStatistic?.purchases || 0}</>,
    },
    {
      title: "Revenue",
      width: "150px",
      render: (_, item) => (
        <>
          <div>{formatIntBalance(item?.dataStatistic?.revenueGT || 0)} FLKZ</div>
          <div>{formatIntBalance(item?.dataStatistic?.revenueRT || 0)} EP</div>
        </>
      ),
    },
    {
      title: "Author Payment Type",
      width: "120px",
      render: (_, item) => {
        if (
          Number(item?.dataStatistic.countComicsGT) === 0 &&
          Number(item?.dataStatistic.countComicsRT) === 0
        )
          return "-";
        return (
          <>
            {Number(item?.dataStatistic.countComicsGT) > 0 && (
              <div>FLKZ ({Number(item?.dataStatistic.countComicsGT)})</div>
            )}
            {Number(item?.dataStatistic.countComicsRT) > 0 && (
              <div>EP ({Number(item?.dataStatistic.countComicsRT)})</div>
            )}
          </>
        );
      },
    },
    {
      title: "Author Payment Format",
      width: "120px",
      render: (_, item) => {
        if (Number(item?.dataStatistic.mgCount) === 0 && item?.dataStatistic.rsData.length === 0)
          return "-";
        return (
          <>
            {Number(item?.dataStatistic.mgTotal) > 0 && (
              <div>
                MG {Number(item?.dataStatistic.mgTotal)}({item?.dataStatistic.mgCount})
              </div>
            )}
            {item?.dataStatistic.rsData.map((rsItem, index) => (
              <div key={index}>
                RS {Number(rsItem.rs)}%({rsItem.count})
              </div>
            ))}
          </>
        );
      },
    },
    {
      title: "Author Earnings",
      width: "150px",
      render: (_, item) => (
        <>
          <div>{formatIntBalance(item?.earningsGT || 0)} FLKZ</div>
          <div>{formatIntBalance(item?.earningsRT || 0)} EP</div>
        </>
      ),
    },
    {
      title: "Payment Completed Amount",
      width: "150px",
      render: (_, item) => (
        <div>{formatIntBalance(item?.paymentStatus.completedAmount || 0)} FLKZ</div>
      ),
    },
    {
      title: "Payment Status",
      width: "150px",
      render: (_, item) => <>{renderPaymentStatus(item)}</>,
    },
    {
      title: "Payment Details",
      width: "150px",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() => item?.id && handleNavigateToPaymentDetailAuthor(item?.id)}
        >
          Detail
        </Button>
      ),
    },
    {
      title: "Edit",
      width: "100px",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() => item?.id && handleNavigateToEditAuthor(item?.id)}
        >
          Edit
        </Button>
      ),
    },
  ];

  const handleNavigateToAddNewAuthor = useCallback(() => {
    router.push("/contents/author-management/registration");
  }, [router]);

  const handleNavigateToEditAuthor = useCallback(
    (authorId: number) => {
      router.push(`/contents/author-management/${authorId}`);
    },
    [router]
  );

  const handleNavigateToPaymentDetailAuthor = useCallback(
    (authorId: number) => {
      router.push(`/contents/author-management/payment-detail?id=${authorId}`);
    },
    [router]
  );

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Author Managements
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex gap-8 justify-between">
          <div className="flex w-[40%] flex-col justify-between">
            <div className="flex items-center gap-4">
              <div className="text-sm w-1/6">Filter</div>
              <div className="flex gap-2">
                <SelectBox
                  defaultValue={searchFilter.paymentStatus}
                  options={paymentStatusOptions}
                  onChange={(value) => handleChangeFilters("paymentStatus", value)}
                  customClassName="text-[14px] !min-w-[220px]"
                />
                <SelectBox
                  defaultValue={searchFilter.paymentFormat}
                  options={paymentFormatOptions}
                  onChange={(value) => handleChangeFilters("paymentFormat", value)}
                  customClassName="text-[14px] !min-w-[220px]"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="text-sm w-1/6">Registered Date</div>
              <div className="flex gap-2">
                <Input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[220px]"
                  value={searchFilter.fromTime}
                  min={fromDatePicker.minDate}
                  max={fromDatePicker.maxDate}
                  onChange={(e) => handleChangeFilters("fromTime", e.target.value)}
                />
                <Input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[220px]"
                  value={searchFilter.toTime}
                  min={toDatePicker.minDate}
                  max={toDatePicker.maxDate}
                  onChange={(e) => handleChangeFilters("toTime", e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="text-sm w-1/6">Search</div>
              <div className="flex gap-2">
                <SelectBox
                  defaultValue={searchFilter.searchBy}
                  options={searchOptions}
                  onChange={(value) => handleChangeFilters("searchBy", value)}
                  customClassName="text-[14px] !min-w-[220px]"
                />
                <Input
                  className="input-sm input-border input-date text-[14px] min-w-[220px]"
                  value={searchFilter.search}
                  onChange={(e) => handleChangeFilters("search", e.target.value)}
                />
                <Button className="btn btn-primary btn-md" onClick={handleSearch}>
                  Search
                </Button>
              </div>
            </div>
          </div>
          <div className="flex gap-4 self-end">
            <Button className="btn btn-green-primary btn-md" onClick={handleNavigateToAddNewAuthor}>
              + Add new Authors
            </Button>
          </div>
        </div>
        <div className="border-t mt-5">
          <Table
            displayTotal
            columns={columns}
            data={authors}
            filter={{
              page: searchFilter.page,
              size: searchFilter.take,
              total: authorTotal,
            }}
            handleChangePage={handleChangePage}
            handleChangeItemPerPage={handleChangeSize}
            customClassForWrapper="overflow-x-auto"
            isDisplayHeaderCenter={true}
            customDisplayData="text-center"
            isRevertIndexNumber={true}
          />
        </div>
      </div>
    </div>
  );
};

export default AuthorManagementComponent;
