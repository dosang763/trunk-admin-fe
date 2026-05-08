import axios, { AxiosError } from "axios";
import Cookies from "js-cookie";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { CharacterService } from "../API/CharacterService";
import {
  DataWaitingAndOrderNumber,
  IResDetailCharacter,
  TypeTraining,
} from "../API/CharacterService.type";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import Table, { IColumn } from "./commons/Table";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import PlusIconWhite from "./icons/PlusIconWhite";
import SearchIcon2 from "./icons/SearchIcon2";
import CancelTrainingModal from "./modals/CancelTrainingModal";
import { PAGE_LIMIT_ADMIN_COMPANY } from "../constants/constant";

interface TrainingProps {
  type: TypeTraining;
}

const listStatus = [
  { label: "All", value: "all" },
  { label: "New", value: "new" },
  { label: "Ready", value: "ready" },
  { label: "Training", value: "training" },
  { label: "Waiting", value: "waiting" },
  { label: "Syncing", value: "syncing" },
];

const listGender = [
  { label: "All", value: "all" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const TrainingListPage: React.FC<TrainingProps> = ({ type }) => {
  const router = useRouter();
  const { query } = router;
  const { user } = useAppSelector((state) => state.auth);
  const savedSize = user ? Cookies.get(`perPageTraining_${user.id}`) : null;

  const [filters, setFilters] = useState({
    page: Number(query.page) || 1,
    size: Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const dispatch = useAppDispatch();

  const [limitPage, setLimitPage] = useState(Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY);
  const [currentPage, setCurrentPage] = useState(Number(query.page) || 1);
  const [listTraining, setListTraining] = useState<IResDetailCharacter[]>([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(null);
  const [dataWaitingAndOrderNumber, setDataWaitingAndOrderNumber] = useState<
    DataWaitingAndOrderNumber[]
  >([]);

  const [selectedSearchStatus, setSelectedSearchStatus] = useState<string>(listStatus[0].value);
  const [selectedSearchGender, setSelectedSearchGender] = useState<string>(listGender[0].value);
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  const [searchParams, setSearchParams] = useState({
    status: selectedSearchStatus,
    gender: selectedSearchGender,
    keyword: searchKeyword,
  });

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const handleNavigateAddCharacter = useCallback(() => {
    router.push(`/ai-management/training-${type}/character`);
  }, [router, type]);

  const getStatusStyle = (status: string, percent?: number, order?: number) => {
    switch (status) {
      case "new":
        return { label: "New", style: "bg-[#2E2E2E]" };
      case "ready":
        return { label: "Ready", style: "bg-[#65a30d]" };
      case "training":
        return {
          label: `Training ${percent}%`,
          style: "bg-[#1870C0]",
        };
      case "waiting":
        return {
          label: order ? `Waiting ${order}` : "Waiting",
          style: "bg-[#F58300]",
        };
      case "syncing":
        return {
          label: "Syncing",
          style: "bg-[#8C26E5]",
        };
      default:
        return {};
    }
  };

  const handleMouseEnter = (id: number) => {
    setHoveredRow(id);
    setSelectedRow(null);
  };

  const handleMouseLeave = () => {
    setHoveredRow(null);
  };

  const columns: IColumn<IResDetailCharacter>[] = [
    {
      title: "No.",
      render: (text, _item, index) => {
        const itemIndex = (currentPage - 1) * limitPage + Number(index) + 1;
        const formattedIndex = itemIndex.toString().padStart(2, "0");
        return <pre className="font-primary text-[14px]">{formattedIndex}</pre>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Name",
      dataIndex: "name",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{text as string}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Gender",
      dataIndex: "gender",
      sortable: false,
      render: (text) => {
        return (
          <p style={{ textTransform: "capitalize" }} className="text-[14px]">
            {String(text)}
          </p>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Avatar",
      dataIndex: "avatar",
      sortable: false,
      render: (text) => {
        return (
          <>{text ? <Image src={text as string} alt="avatar" width={42} height={42} /> : "-"}</>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Loss",
      dataIndex: "loss",
      render: (text, item) => {
        const roundedLoss = text ? `${Number(text).toFixed(2)}%` : "-";
        return <p className="text-[14px]">{roundedLoss}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Number of Stories in Use",
      dataIndex: "storiesIdUsed",
      render: (_text, item) => {
        const numberStoryUsed =
          item?.storiesIdUsed && item.storiesIdUsed.length > 0 ? item.storiesIdUsed.length : "-";
        return <p className="text-[14px]">{numberStoryUsed}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !w-[150px]",
    },
    {
      title: "Trained Images",
      dataIndex: "countImage",
      sortable: false,
      render: (text, item) => {
        return <p className="text-[14px]">{Number(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text, item) => {
        const orderNumber = dataWaitingAndOrderNumber.find(
          (data) => data.id === item?.id
        )?.orderNumber;

        const { label, style } = getStatusStyle(
          String(text),
          item?.percent ? Number(item.percent) : 0,
          orderNumber
        );

        return (
          <div
            className={`p-1 text-white rounded-lg w-[110px] text-center text-[14px] ${style} ${
              String(text) === "waiting" ? "cursor-pointer" : ""
            }`}
            onClick={() => {
              if (String(text) === "waiting") {
                setSelectedCharacterId(item?.id || null);
                setShowCancelModal(true);
              }
            }}
          >
            {label}
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px] ",
    },
    {
      title: "Details",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                sessionStorage.setItem("trainingId", String(currentPage));
                sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
                router.push(`/ai-management/training-${type}/character/${item?.id}`);
              }}
            >
              Details
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    // {
    //     title: "Generate",
    //     render: (text, item) => {
    //         return (
    //             <div className="flex flex-row items-center gap-2">
    //                 <Button
    //                     className="btn btn-primary btn-md h-[30px] text-[13px]"
    //                     onClick={() => {
    //                         sessionStorage.setItem("trainingId", String(currentPage));
    //                         sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
    //                         router.push(
    //                             `/ai-management/create-character/${item?.aiWebtoonPrepareCharacter?.id}/generated`
    //                         );
    //                     }}
    //                     disabled={item?.aiWebtoonPrepareCharacter === null}
    //                 >
    //                     Details
    //                 </Button>
    //             </div>
    //         );
    //     },
    //     customClassTd: "!py-[5px] h-[42px]",
    // },
    {
      title: "Train AI",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                sessionStorage.setItem("trainingId", String(currentPage));
                sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
                router.push(`/ai-management/training-${type}/character/${item?.id}/training`);
              }}
            >
              Details
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    // {
    //   title: "Statistics",
    //   render: (text, item) => {
    //     const checkTesting = item?.isTesting;

    //     return (
    //       <div className="flex flex-row items-center gap-2">
    //         <Button
    //           className="btn btn-primary btn-md h-[30px] text-[13px]"
    //           onClick={() => {
    //             if (item?.id) {
    //               sessionStorage.setItem("trainingId", String(currentPage));
    //               sessionStorage.setItem(
    //                 "selectedRowTrainingId",
    //                 String(item?.id)
    //               );
    //               router.push(
    //                 `/ai-management/training-${type}/statistics/${item.id}`
    //               );
    //             }
    //           }}
    //           disabled={checkTesting === false}
    //         >
    //           Details
    //         </Button>
    //       </div>
    //     );
    //   },
    //   customClassTd: "!py-[5px] h-[42px]",
    // },
    {
      title: "Sample",
      render: (text, item) => {
        // const checkTesting = item?.isTesting;

        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                if (item?.id) {
                  sessionStorage.setItem("trainingId", String(currentPage));
                  sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
                  router.push(`/ai-management/training-${type}/sample/${item.id}`);
                }
              }}
              // disabled={checkTesting === false}
            >
              Details
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Test",
      render: (text, item) => {
        const checkTesting = item?.isTesting;
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                if (item?.id) {
                  sessionStorage.setItem("trainingId", String(currentPage));
                  sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
                  router.push(`/ai-management/training-${type}/testing/${item.id}`);
                }
              }}
              disabled={checkTesting === false}
            >
              Details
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
                  handleOpenConfirmDeleteCharacterTraining(item.id);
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
  const handleChangePage = useCallback(
    (page: number) => {
      if (!user) return;
      setCurrentPage(page);
      sessionStorage.setItem("trainingListPage", String(page));
      if (page > 1) {
        router.push(`/ai-management/training-${type}?page=${page}&size=${limitPage}`);
      } else {
        router.push(`/ai-management/training-${type}`);
      }
      setFilters((prevFilter) => ({
        ...prevFilter,
        page,
      }));
    },
    [router, limitPage, type, user]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      if (!user) return;

      setLimitPage(size);
      setCurrentPage(page);
      Cookies.set(`perPageTraining_${user.id}`, String(size));
      if (size !== PAGE_LIMIT_ADMIN_COMPANY) {
        router.push(`/ai-management/training-${type}?size=${size}`);
      } else {
        router.replace(`/ai-management/training-${type}`);
      }
      setFilters((prevFilter) => {
        return {
          ...prevFilter,
          size,
          page,
        };
      });
    },
    [router, type, user]
  );

  useEffect(() => {
    if (!user) return;

    // Read values from user-specific cookies when component initializes
    const savedSize = Cookies.get(`perPageTraining_${user.id}`);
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
  }, [query.page, user]);

  useEffect(() => {
    const savedPage = sessionStorage.getItem("trainingListPage");
    if (savedPage) {
      setCurrentPage(Number(savedPage));
      sessionStorage.removeItem("trainingListPage");
    }
  }, []);

  useEffect(() => {
    const savedRowId = sessionStorage.getItem("selectedRowTrainingId");
    if (savedRowId) {
      setSelectedRow(Number(savedRowId));
      sessionStorage.removeItem("selectedRowTrainingId");
    }
  }, []);

  const fetchListTraining = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        limit: limitPage,
        page: currentPage,
        type,
        gender: selectedSearchGender,
        status: selectedSearchStatus,
        name: searchKeyword,
      };
      const res = await CharacterService.getListTraining(params);
      setListTraining(res.data.data.data);
      setDataWaitingAndOrderNumber(res.data.data.dataWaitingAndOrderNumber);
      setFilters((prev) => ({
        ...prev,
        total: res.data.data.total,
      }));
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [limitPage, currentPage, type, selectedSearchGender, selectedSearchStatus, searchKeyword]);

  const handleSearch = useCallback(() => {
    setSelectedSearchGender(searchParams.gender);
    setSelectedSearchStatus(searchParams.status);
    setSearchKeyword(searchParams.keyword);
    setCurrentPage(1);
    setFilters((prev) => ({
      ...prev,
      page: 1,
    }));
  }, [searchParams]);

  const fetchListTrainingInterval = useCallback(async () => {
    try {
      const params = {
        limit: limitPage,
        page: currentPage,
        type,
        gender: selectedSearchGender,
        status: selectedSearchStatus,
        name: searchKeyword,
      };
      const res = await CharacterService.getListTraining(params);
      setListTraining(res.data.data.data);
      setDataWaitingAndOrderNumber(res.data.data.dataWaitingAndOrderNumber);
      setFilters((prev) => ({
        ...prev,
        total: res.data.data.total,
      }));
    } catch (error) {
      console.error("Error fetching story list:", error);
    }
  }, [currentPage, searchKeyword, selectedSearchGender, selectedSearchStatus, limitPage, type]);

  const handleDeleteCharacterTraining = useCallback(
    async (id: number) => {
      try {
        const response = await CharacterService.deleteCharacterTraining(id);
        if (response) {
          fetchListTraining();
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Character deleted successfully",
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
    [fetchListTraining, dispatch]
  );

  const handleOpenConfirmDeleteCharacterTraining = useCallback(
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this character?",
          onActionHandler: () => handleDeleteCharacterTraining(id),
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handleDeleteCharacterTraining]
  );

  useEffect(() => {
    fetchListTraining();
  }, [fetchListTraining]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchListTrainingInterval();
    }, 3000);

    return () => clearInterval(intervalId);
  }, [fetchListTrainingInterval]);

  useEffect(() => {
    fetchListTraining();
  }, [currentPage, fetchListTraining, limitPage, type]);

  useEffect(() => {
    sessionStorage.removeItem("trainingId");
  }, []);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    },
    [handleSearch]
  );

  const handleCancelTraining = useCallback(async () => {
    if (!selectedCharacterId) return;

    try {
      const res = await CharacterService.cancelTraining(selectedCharacterId);
      if (res) {
        setShowCancelModal(false);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description: "Cancel training successfully",
            type: "success",
          })
        );
        fetchListTraining(); // Refresh the list
      }
    } catch (error) {
      console.error("Error canceling training:", error);
      if (error instanceof AxiosError) {
        console.log("ee", error);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: error.response?.data?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: "Cancel training failed",
            type: "danger",
          })
        );
      }
    }
  }, [selectedCharacterId, fetchListTraining, dispatch]);

  return (
    <>
      <PageHeaderWithoutState
        tab={""}
        onSetTab={(tab) => {
          router.push(`/ai-management/training-${type}/${tab}`);
        }}
        tabOptions={[
          { label: "Training", value: "" },
          { label: "Training Statistics", value: "statistics" },
          { label: "Testing", value: "testing" },
        ]}
        additionalClass="mt-0 w-full"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Training
          </div>
        }
      />

      <div className="h-full pb-7 px-9 grid grid-cols-none grid-rows-[80px_80px_1fr] ">
        <div className="col-span-1">
          <Table
            displayTotal
            additionalFilterComponent={
              <div className="flex items-center gap-4 ">
                <div className=" flex gap-4 first-letter: mt-[10px]">
                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-bold">Status</p>
                    <SelectBox
                      defaultValue={searchParams.status}
                      onChange={(value: string | number) =>
                        setSearchParams((prev) => ({
                          ...prev,
                          status: String(value),
                        }))
                      }
                      options={listStatus}
                      customClassName="!w-[150px] !border-[1px]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <p className="text-[14px] font-bold">Gender</p>
                    <SelectBox
                      defaultValue={searchParams.gender}
                      onChange={(value: string | number) =>
                        setSearchParams((prev) => ({
                          ...prev,
                          gender: String(value),
                        }))
                      }
                      options={listGender}
                      customClassName="!w-[150px] !border-[1px]"
                    />
                  </div>
                  <div className="relative ">
                    <Input
                      value={searchParams.keyword}
                      onChange={(e) =>
                        setSearchParams((prev) => ({
                          ...prev,
                          keyword: e.target.value,
                        }))
                      }
                      placeholder="Character Name"
                      onKeyPress={handleKeyPress}
                      className="px-3 py-[6px] pl-9 border rounded-lg w-[170px]"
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
                  <Button
                    className="btn btn-primary rounded-lg  px-3 py-[10px]"
                    onClick={handleSearch}
                  >
                    Search
                  </Button>
                </div>
                <Button
                  className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] mt-[10px]"
                  onClick={handleNavigateAddCharacter}
                >
                  <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                  <div className="text-sm">Add Character</div>
                </Button>
              </div>
            }
            columns={columns}
            data={listTraining}
            displayIndexNumber={false}
            textNoDataSearch="No admin account found for this search"
            handleChangePage={handleChangePage}
            filter={filters}
            handleChangeItemPerPage={handleChangeItemPerPage}
            loading={loading}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
            handleDeleteSeachKeyword={() => {
              setSearchParams((prev) => ({
                ...prev,
                status: "all",
                gender: "all",
                keyword: "",
              }));
            }}
            onRowMouseEnter={handleMouseEnter}
            onRowMouseLeave={handleMouseLeave}
            hoveredRow={hoveredRow}
            selectedRow={selectedRow}
          />
        </div>
      </div>

      <CancelTrainingModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelTraining}
      />
    </>
  );
};

export default TrainingListPage;
