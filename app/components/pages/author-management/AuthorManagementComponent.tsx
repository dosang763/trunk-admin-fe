import React, { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import moment from "moment";
import {
  AuthorFilter,
  SearchBy,
  authorActions,
  getAuthors,
} from "../../../features/content/author/authorSlice";
import { removeEmptyElementFromObj } from "../../../utils/utils";
import { Button } from "../../bases/Button";
import { AuthorInfo, AuthorParams } from "../../../features/content/author/authorType";
import Table, { IColumn } from "../../commons/Table";
import { formatIntBalance } from "../../../utils/format";
import { useRouter } from "next/router";
import SearchFilter from "./SearchFilter";

const AuthorManagementComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { searchFilter, authors, authorTotal } = useAppSelector((state) => state.author);

  const transformSearchFilter = useCallback(() => {
    const transformFilter: AuthorParams = {
      page: searchFilter.page,
      limit: searchFilter.limit,
      dateFilterStart: searchFilter.fromTime,
      dateFilterEnd: searchFilter.toTime,
      name: searchFilter.search,
      // ...searchFilter,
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
          limit: size,
        })
      );
      const transformFilter = transformSearchFilter();
      dispatch(
        getAuthors({
          ...transformFilter,
          limit: size,
        })
      );
    },
    [dispatch, searchFilter, transformSearchFilter]
  );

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
          {item?.id || 0}
        </div>
      ),
    },
    {
      title: "Views",
      width: "50px",
      render: (_, item) => <>{item?.id || 0}</>,
    },
    {
      title: "Purchases",
      width: "50px",
      render: (_, item) => <>{item?.id || 0}</>,
    },
    {
      title: "Revenue",
      width: "150px",
      render: (_, item) => <>{formatIntBalance(item?.id || 0)} KRW</>,
    },
    {
      title: "Author Payment Type",
      width: "120px",
      render: (_, item) => {
        return "-";
      },
    },
    {
      title: "Author Payment Format",
      width: "120px",
      render: (_, item) => {
        return "-";
      },
    },
    {
      title: "Author Earnings",
      width: "150px",
      render: (_, item) => <>{formatIntBalance(0)} KRW</>,
    },
    {
      title: "Payment Completed Amount",
      width: "150px",
      render: (_, item) => <>{formatIntBalance(0)} KRW</>,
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
          <SearchFilter
            filter={searchFilter}
            onChangeFilters={handleChangeFilters}
            onSearch={handleSearch}
          />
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
              size: searchFilter.limit,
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
