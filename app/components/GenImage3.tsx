import axios from "axios";
import Cookies from "js-cookie";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AiImage3Service } from "../API/AIGenImage3";
import { StoryService } from "../API/StoryService";
import { IResStoryDetail } from "../API/StoryService.type";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { TUserSortBy } from "../features/user/userAPI";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Table, { IColumn, TableFilterParams } from "./commons/Table";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import PlusIconWhite from "./icons/PlusIconWhite";
import SearchIcon2 from "./icons/SearchIcon2";
import NewStoryModal from "./modals/NewStoryModal";
import { IReqStoryList3, IResListImage3 } from "../API/AIGenImage3.type";

const PAGE_LIMIT_ADMIN_COMPANY = 50;

const listTypeSearch = [
  { label: "Admin", value: "admin_name" },
  { label: "Title", value: "title" },
];
const listStatus = [
  { label: "Show", value: "show" },
  { label: "Hide", value: "hide" },
  { label: "All", value: "all" },
];

const listSearchByTime = [
  { label: "Creation Date", value: "createdAt" },
  { label: "Recent Edit Date", value: "updatedAt" },
];

const GenImage3 = () => {
  const router = useRouter();
  const { query } = router;
  const { user } = useAppSelector((state) => state.auth);

  const dispatch = useAppDispatch();
  const savedSize = user ? Cookies.get(`perPage3_${user.id}`) : null;
  const savedStatus = user ? Cookies.get(`status3_${user.id}`) : "show";

  const [filters, setFilters] = useState<TableFilterParams>({
    page: Number(query.page) || 1,
    size: Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
    sortBy: "",
    direction: "ASC",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [dataStory, setDataStory] = useState<IResListImage3[]>([]);
  const [limitPage, setLimitPage] = useState(Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY);
  const [currentPage, setCurrentPage] = useState(Number(query.page) || 1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [selectedSearchType, setSelectedSearchType] = useState<string>("admin_name");
  const [selectedTimeType, setSelectedTimeType] = useState<string>("createdAt");
  const [selectedStatus, setSelectedStatus] = useState<string>(savedStatus || "show");
  //hover row table
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const [searchParams, setSearchParams] = useState({
    searchType: "admin_name",
    fromDate: fromDate,
    toDate: toDate,
    keyword: searchInput,
    searchByTime: "createdAt",
  });

  const goToDetailPage = (storyboardId: number) => {
    Cookies.set("perPage3", String(limitPage));
    sessionStorage.setItem("pageImage3", String(currentPage));
    sessionStorage.setItem("selectedRowImage3", String(storyboardId));
    router.push(`/ai-management/image-3/${storyboardId}`);
  };

  const columns: IColumn<IResListImage3>[] = [
    {
      title: "No.",
      dataIndex: "id",
      render: (text, item, index) => {
        const itemIndex = (currentPage - 1) * limitPage + Number(index) + 1;
        const formattedIndex = itemIndex.toString().padStart(2, "0");
        return <pre className="font-primary text-[14px]">{formattedIndex}</pre>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },

    {
      title: "Title",
      dataIndex: "title",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{String(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Creation Date",
      dataIndex: "createdAt",
      sortable: true,
      render: (text, item) => {
        const date = item?.createdAt;
        return moment(date).format("YYYY-MM-DD HH:mm");
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Recent Edit Date",
      dataIndex: "updatedAt",
      sortable: true,
      render: (text, item) => {
        const date = item?.latestChapterUpdatedAt || item?.updatedAt;
        return moment(date).format("YYYY-MM-DD HH:mm");
      },
      customClassTd: "!py-[5px] h-[42px]",
    },

    {
      title: "Number of Chapters",
      dataIndex: "numberOfChapters",
      sortable: false,
      render: (text, item) => {
        return <p className="text-[14px]">{item?.numberOfChapters}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Admin",
      dataIndex: "admin",
      sortable: false,
      render: (text, item) => {
        return <p className="text-[14px]">{item?.admin?.username}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Details",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                if (item) {
                  goToDetailPage(item.id);
                }
              }}
            >
              Details
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },

    {
      title: "Done",
      dataIndex: "status",
      sortable: false,
      render: (text, item) => {
        const isActive = item?.isReady;
        return (
          <div className="flex items-center gap-[10px]">
            <Button
              // onClick={() => handleToggleStatus(item)}
              className={`
                                flex items-center justify-center
                                w-[34px] h-[18px] rounded-full
                                focus:outline-none
                                ${
                                  isActive
                                    ? "bg-red-500 hover:bg-red-600"
                                    : "bg-gray-300 hover:bg-gray-400"
                                }
                                `}
            >
              <div
                className={`
                                w-3 h-3 rounded-full
                                transition-transform duration-300
                                ${isActive ? "transform translate-x-2" : "transform -translate-x-2"}
                                bg-white
                            `}
              />
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Status",
      dataIndex: "isHidden",
      render: (_text, item) => {
        if (!item?.id) return;
        const statusRecord = item?.isHidden === true ? "Hidden" : "Show";

        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className={`btn btn-md h-[30px] text-[13px] w-[70px] text-white ${
                item.isHidden === true ? "bg-[#DC413A]" : "bg-[#009A33]"
              } !hover:${item.isHidden === true ? "bg-[#DC413A]" : "bg-[#009A33]"}`}
              onClick={() => changeStatus(item.id)}
            >
              {statusRecord}
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              onClick={() => {
                if (item) {
                  handleOpenConfirmDelete(item.id);
                }
              }}
            >
              <DeleteOutlineIcon />
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
  ];

  const handleMouseEnter = (id: number) => {
    setHoveredRow(id);
    setSelectedRow(null);
  };

  const handleMouseLeave = () => {
    setHoveredRow(null);
  };

  const fetchListStory = useCallback(async () => {
    try {
      setLoading(true);
      const params: IReqStoryList3 = {
        page: currentPage,
        limit: limitPage,
        search: searchKeyword,
        fromTime: fromDate,
        toTime: toDate,
        searchBy: selectedSearchType,
        searchByTime: selectedTimeType,
        hidden: selectedStatus,
        ...(filters.sortBy && {
          sortBy: filters.sortBy,
          direction: filters.direction,
        }),
      };
      const res = await AiImage3Service.getListStoryImage3({ ...params });
      if (res.data) {
        const data = res.data.data.data;
        setDataStory(data);
        setFilters((prev) => ({
          ...prev,
          total: res.data.data.total,
        }));
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    limitPage,
    searchKeyword,
    fromDate,
    toDate,
    selectedSearchType,
    selectedTimeType,
    selectedStatus,
    filters.sortBy,
    filters.direction,
  ]);

  const handleDeleteStory = useCallback(
    async (id: number) => {
      try {
        const response = await AiImage3Service.deleteStoryImage3(id);
        if (response) {
          fetchListStory();
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Story deleted successfully",
              description: "",
              type: "success",
            })
          );
        }
      } catch (error) {
        console.error("Error deleting character:", error);
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Delete failed",
              type: "danger",
            })
          );
        }
      }
    },
    [fetchListStory, dispatch]
  );

  const handleOpenConfirmDelete = useCallback(
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this story?",
          onActionHandler: () => handleDeleteStory(id),
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handleDeleteStory]
  );

  const changeStatus = useCallback(
    async (id: number) => {
      try {
        const res = await AiImage3Service.updateStatus3(id);
        if (res) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Change status successfully",
              description: "",
              type: "success",
            })
          );
          fetchListStory();
        }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Delete failed",
              type: "danger",
            })
          );
        }
      }
    },
    [dispatch, fetchListStory]
  );

  const handleToggleStatus = useCallback(
    async (item?: IResStoryDetail) => {
      try {
        await StoryService.changeStatus({ id: item?.id || 0, screen: "storyboard" });
        fetchListStory();
      } catch (error: any) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error.response?.data.message,
            type: "danger",
          })
        );
      }
    },
    [dispatch, fetchListStory]
  );
  const handleChangePage = useCallback(
    (page: number) => {
      if (!user) return;

      setCurrentPage(page);

      if (page > 1) {
        router.push(`/ai-management/image-3?page=${page}&size=${limitPage}`);
      } else {
        router.replace("/ai-management/image-3");
      }

      setFilters((prevFilter) => ({
        ...prevFilter,
        page,
      }));
    },
    [router, limitPage, user]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      if (!user) return;

      setLimitPage(size);
      setCurrentPage(page);

      Cookies.set(`perPage3_${user.id}`, String(size));

      if (size !== PAGE_LIMIT_ADMIN_COMPANY) {
        router.push(`/ai-management/image-3?size=${size}`);
      } else {
        router.replace("/ai-management/image-3");
      }
      setFilters((prevFilter) => ({
        ...prevFilter,
        size,
        page,
      }));
    },
    [router, user]
  );

  useEffect(() => {
    setCurrentPage(query.page ? Number(query.page) : 1);
  }, [query.page]);

  useEffect(() => {
    if (!user) return;

    // Read values from user-specific cookies when component initializes
    const savedSize = Cookies.get(`perPage3_${user.id}`);
    const savedStatus = Cookies.get(`status3_${user.id}`);
    if (savedSize) {
      setLimitPage(Number(savedSize));
      setFilters((prevFilters) => ({
        ...prevFilters,
        size: Number(savedSize),
        page: Number(query.page),
      }));
    } else {
      setLimitPage(PAGE_LIMIT_ADMIN_COMPANY);
      setFilters((prevFilters) => ({
        ...prevFilters,
        size: PAGE_LIMIT_ADMIN_COMPANY,
      }));
    }

    if (savedStatus) {
      setSelectedStatus(savedStatus);
    }
  }, [query.page, user]);

  useEffect(() => {
    fetchListStory();
  }, [fetchListStory]);

  const handleSortTable = (field: string) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      sortBy: field as TUserSortBy,
      direction:
        filters.sortBy !== field ? filters.direction : filters.direction === "ASC" ? "DESC" : "ASC",
    }));
  };

  useEffect(() => {
    const savedRowImage3Id = sessionStorage.getItem("selectedRowImage3");
    if (savedRowImage3Id) {
      setSelectedRow(Number(savedRowImage3Id));
      sessionStorage.removeItem("selectedRowImage3");
    }
  }, []);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleNewStory = useCallback(
    async (title: string) => {
      try {
        const response = await AiImage3Service.titleNewStory3({ title });

        if (response) {
          setIsModalOpen(false);
          fetchListStory();
        }
      } catch (error) {
        console.error("Error creating new story:", error);
      }
    },
    [fetchListStory]
  );

  const handleSearch = useCallback(() => {
    setSelectedSearchType(searchParams.searchType);
    setFromDate(searchParams.fromDate);
    setToDate(searchParams.toDate);
    setSearchKeyword(searchParams.keyword.trim());
    setSelectedTimeType(searchParams.searchByTime);
    setCurrentPage(1);
    setFilters((prev) => ({
      ...prev,
      page: 1,
    }));
    router.replace("/ai-management/image-3");
  }, [searchParams, router]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    },
    [handleSearch]
  );

  useEffect(() => {
    sessionStorage.removeItem("pageImage");
  }, []);

  // Add fromDatePicker and toDatePicker using useMemo
  const fromDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: searchParams.toDate ? moment(searchParams.toDate).valueOf() : moment().valueOf(),
      maxDate: searchParams.toDate
        ? moment(searchParams.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [searchParams.toDate]);

  const toDatePicker = useMemo(() => {
    return {
      minValue: moment(searchParams.fromDate).valueOf(),
      minDate: moment(searchParams.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [searchParams.fromDate]);

  // Add handleBlurInput function
  const handleBlurInput = useCallback(
    (value: string, type: "from" | "to") => {
      let datePicked = value;

      if (moment(datePicked).valueOf() > moment().valueOf()) {
        datePicked = moment().format("YYYY-MM-DD");
        if (type === "from") {
          setFromDate(datePicked);
        } else {
          setToDate(datePicked);
        }
      }

      if (type === "from" && (!toDate || moment(datePicked).valueOf() > moment(toDate).valueOf())) {
        setFromDate(datePicked);
        setToDate(datePicked);
      } else if (type === "to" && moment(datePicked).valueOf() < moment(fromDate).valueOf()) {
        setFromDate(datePicked);
        setToDate(datePicked);
      }
    },
    [fromDate, toDate]
  );

  const handleStatusChange = (value: string | number) => {
    const status = value.toString();
    setSelectedStatus(status);
    setCurrentPage(1); // Reset page to 1
    setFilters((prevFilters) => ({
      ...prevFilters,
      page: 1,
    }));
    if (user) {
      Cookies.set(`status3_${user.id}`, status);
    }
    // Update the router to reflect the new page number
    router.push({
      pathname: router.pathname,
      query: { ...router.query, page: 1 },
    });
  };

  return (
    <div className="grid grid-cols-none grid-rows-[80px_80px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Generate Image
      </div>

      <div className="col-span-1">
        <Table
          displayTotal
          additionalFilterComponent={
            <div className="flex items-start gap-3 ">
              <div className="relative flex items-center gap-2 ml-[10px]">
                <SelectBox
                  options={listSearchByTime}
                  onChange={(value: string | number) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      searchByTime: value.toString(),
                    }))
                  }
                  defaultValue={searchParams.searchByTime}
                  customClassName="text-[14px] !w-[170px] !border-[1px]"
                />
                <input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px] !border-[1px]"
                  value={searchParams.fromDate || ""}
                  min={fromDatePicker.minDate}
                  max={fromDatePicker.maxDate}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      fromDate: e.target.value,
                    }))
                  }
                  placeholder="From"
                  onBlur={(e) => handleBlurInput(e.target.value, "from")}
                  required={true}
                />
                <input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px] !border-[1px]"
                  value={searchParams.toDate || ""}
                  min={toDatePicker.minDate}
                  // max={toDatePicker.maxDate}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      toDate: e.target.value,
                    }))
                  }
                  placeholder="To"
                  onBlur={(e) => handleBlurInput(e.target.value, "to")}
                  required={true}
                />
                <SelectBox
                  options={listTypeSearch}
                  onChange={(value: string | number) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      searchType: value.toString(),
                    }))
                  }
                  defaultValue={searchParams.searchType}
                  customClassName="text-[14px] !w-[150px] !border-[1px]"
                />
                <div className="relative w-[250px]">
                  <Input
                    type="text"
                    value={searchParams.keyword}
                    onChange={(e) =>
                      setSearchParams((prev) => ({
                        ...prev,
                        keyword: e.target.value,
                      }))
                    }
                    onKeyPress={handleKeyPress}
                    className="px-3 py-[6px] pl-9 border rounded-lg w-full"
                  />
                  <div
                    className="btn rounded-none border-0 flex justify-center items-center absolute left-[13px] top-[10px]"
                    onClick={handleSearch}
                  >
                    <div className="h-icon-sm grow-0 shrink-0 w-5">
                      <SearchIcon2 />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSearch} className="btn btn-primary h-[38px] px-4 rounded-lg">
                  Search
                </Button>
              </div>
              <div className="flex flex-col gap-2">
                <Button onClick={openModal} className="btn btn-primary px-3 py-[10px] rounded-lg ">
                  <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                  <div className="text-sm">New Story</div>
                </Button>
                <SelectBox
                  options={listStatus}
                  onChange={handleStatusChange}
                  defaultValue={selectedStatus}
                  customClassName="text-[14px] !w-[150px] !border-[1px]"
                />
              </div>
            </div>
          }
          columns={columns}
          data={dataStory}
          displayIndexNumber={false}
          textNoDataSearch="No stories found for this search"
          handleChangePage={handleChangePage}
          filter={filters}
          handleChangeItemPerPage={handleChangeItemPerPage}
          loading={loading}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
          handleDeleteSeachKeyword={() => {
            setSearchInput("");
            setSearchKeyword("");
          }}
          onRowMouseEnter={handleMouseEnter}
          onRowMouseLeave={handleMouseLeave}
          hoveredRow={hoveredRow}
          selectedRow={selectedRow}
          handleSort={handleSortTable}
        />
      </div>

      <NewStoryModal isOpen={isModalOpen} onClose={closeModal} onSave={handleNewStory} />
    </div>
  );
};

export default GenImage3;
