import { formatSmartNumber } from "@/app/utils/FormatNumber";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import {
  AuthorFilter,
  SearchBy,
  authorActions,
  getAuthors,
} from "../../../features/content/author/authorSlice";
import { AuthorInfo, AuthorParams } from "../../../features/content/author/authorType";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import { removeEmptyElementFromObj } from "../../../utils/utils";
import { Button } from "../../bases/Button";
import Table, { IColumn } from "../../commons/Table";
import SearchFilter from "./SearchFilter";
import { initialStateAuthor } from "@/app/features/content/author/authorSlice";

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
      dateFilter: "createdAt",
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
  // Load size from localStorage
    const savedSize = localStorage.getItem("authorListPageSize");
    const limit = savedSize ? parseInt(savedSize) : searchFilter.limit;

    const transformFilter = transformSearchFilter();

  // Update limit from localStorage
    transformFilter.limit = limit;

    if (router.query.author) {
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          searchBy: SearchBy.AUTHOR,
          search: router.query.author as string,
          isSearchAbsolute: true,
          limit,
        })
      );

      transformFilter.searchBy = SearchBy.AUTHOR;
      transformFilter.search = router.query.author as string;
      transformFilter.isSearchAbsolute = true;
    } else {
  // Set limit into searchFilter even when router.query.author is missing
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          limit,
        })
      );
    }
    dispatch(getAuthors(transformFilter));
  }, [router.query.author]);

  const handleChangePage = useCallback(
    (page: number) => {
      const transformFilter = transformSearchFilter();
      dispatch(
        getAuthors({
          ...transformFilter,
          page,
        })
      ).then(() => {
        dispatch(
          authorActions.setSearchFilter({
            ...searchFilter,
            isSearchAbsolute: false,
            page,
          })
        );
      });
    },
    [dispatch, searchFilter, transformSearchFilter]
  );

  const handleChangeSize = useCallback(
    (size: number) => {
      localStorage.setItem("authorListPageSize", size.toString());
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          page: 1,
          limit: size,
        })
      );
      const transformFilter = transformSearchFilter();
      dispatch(getAuthors({ ...transformFilter, limit: size }));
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
      render: (_, item) => <>{formatSmartNumber(item?.publishedContentCount || 0)}</>,
    },
    {
      title: "Views",
      width: "50px",
      render: (_, item) => <>{formatSmartNumber(item?.totalEpisodeViews || 0)}</>,
    },
    {
      title: "Purchases",
      width: "50px",
      render: (_, item) => <>{formatSmartNumber(item?.totalViewPurchases || 0)}</>,
    },
    // {
    //   title: "Revenue",
    //   width: "150px",
    //   render: (_, item) => <>{formatSmartNumber(0)} KRW</>,
    // },
    // {
    //   title: "Author Earnings",
    //   width: "150px",
    //   render: (_, item) => <>{formatSmartNumber(0)} KRW</>,
    // },
    // {
    //   title: "Payment Completed Amount",
    //   width: "150px",
    //   render: (_, item) => <>{formatSmartNumber(0)} KRW</>,
    // },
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

  useEffect(() => {
    dispatch(
      authorActions.setSearchFilter({
        ...initialStateAuthor.searchFilter,
        limit: searchFilter.limit,
      })
    );
  }, []);

  useEffect(() => {
    const savedPageSize = localStorage.getItem("authorListPageSize");
    if (savedPageSize) {
      dispatch(
        authorActions.setSearchFilter({
          ...searchFilter,
          limit: parseInt(savedPageSize),
        })
      );
    }
  }, [authors]);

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
