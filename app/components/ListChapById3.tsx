import axios from "axios";
import cn from "classnames";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Slider from "react-slick";
import { Character, Status } from "../API/CharacterService.type";
import { TestingService } from "../API/Testing";
import { EAiWebtoonCharacterType } from "../API/Testing.type";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import Tooltip from "./bases/Tooltip";
import Table, { IColumn } from "./commons/Table";
import CheckedSumIcon from "./icons/CheckedSumICon";
import DeleteOutlineIcon from "./icons/DeleteOutlineIcon";
import EditSumIcon from "./icons/EditSumIcon";
import LoadingIcon from "./icons/LoadingIcon";

import moment from "moment";
import { IBorderConfig } from "../API/AIChapterService3.type";
import { AiImage3Service } from "../API/AIGenImage3";
import { IResChapter3, IResListImage3 } from "../API/AIGenImage3.type";
import { modalSliceActions } from "../features/modal/modal";
import { TUserSortBy } from "../features/user/userAPI";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import NotFound from "./commons/NotFound";
import { NextArrow, PrevArrow } from "./commons/SliderArrow";
import RandomIcon from "./icons/RandomIcon";
import SearchIcon2 from "./icons/SearchIcon2";
import AddChapterModal from "./modals/AddChapterModal";
import DialogueFontModal from "./modals/DialogueFontModal";
import ModalBordersSetting from "./modals/ModalBordersSetting";
import UploadFileModal3 from "./modals/UploadFileModal3";
import ViewFile from "./modals/ViewFile";

const listTypeSearch = [
  { label: "Admin", value: "admin_name" },
  { label: "Chapter Name", value: "title" },
];

const typeSearch = [
  { label: "Creation Date", value: "createdAt" },
  { label: "Recent Edit Date", value: "updatedAt" },
];
export interface FontSettings {
  fontFamily: string;
  fontSize: number;
  fontStyle: string;
  fontWeight: string;
  aiLetteringLanguageId?: number;
  dialogueColor?: string;
  dialogueFontStyle?: string;
  bubbleFillColor?: string;
  bubbleStrokeColor?: string;
}

export const measureTextWidth = (text: string, font: string): number => {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (context) {
    context.font = font;
    return context.measureText(text).width;
  }
  return 0;
};

const ListChapById3 = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const SlickSlider = Slider as unknown as React.FC<any>;

  const { idStory3 } = router.query;
  const { user } = useAppSelector((state) => state.auth);

  // State for managing steps, starting with step 1
  const [loading, setLoading] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const [titleStory, setTitleStory] = useState<string>("");

  const [chapterDetails, setChapterDetails] = useState<IResChapter3[]>([]);
  const [allCharactersFlux, setAllCharactersFlux] = useState<Character[]>([]);
  const [allCharactersSDXL, setAllCharactersSDXL] = useState<Character[]>([]);

  const [storyDetails, setStoryDetails] = useState<IResListImage3 | null>(null);
  const [borderConfig, setBorderConfig] = useState<IBorderConfig | null>(null);

  const titleTextareaRef = useRef<HTMLTextAreaElement>(null);
  const chapterNameRef = useRef<HTMLTextAreaElement>(null);

  const [editingChapterId, setEditingChapterId] = useState<number | null>(null);
  const [updatedChapterTitle, setUpdatedChapterTitle] = useState<string>("");

  const [fileToView, setFileToView] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");

  const [searchInput, setSearchInput] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [selectedSearchType, setSelectedSearchType] = useState<string>("admin_name");
  const [selectedTimeType, setSelectedTimeType] = useState<string>("createdAt");

  const [isDialogueFontModalOpen, setIsDialogueFontModalOpen] = useState(false);
  const [isNotFoundChapter, setIsNotFoundChapter] = useState<boolean>(false);
  const [isOpenBordersSetting, setIsOpenBordersSetting] = useState(false);

  const [filters, setFilters] = useState<{
    sortBy: string;
    direction: "ASC" | "DESC" | undefined;
  }>({
    sortBy: "",
    direction: "ASC",
  });

  const [fontSettings, setFontSettings] = useState<FontSettings>({
    fontFamily: "",
    fontSize: 0,
    fontStyle: "",
    fontWeight: "",
    aiLetteringLanguageId: 0,
    dialogueColor: "",
    dialogueFontStyle: "",
    bubbleFillColor: "",
    bubbleStrokeColor: "",
  });

  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const characterNameRef = useRef<HTMLSpanElement | null>(null);

  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);

  // Update fontSettings when storyDetails are fetched
  useEffect(() => {
    if (storyDetails) {
      setFontSettings({
        fontFamily: String(storyDetails.fontFamily),
        fontStyle: String(storyDetails.fontStyle),
        fontSize: Number(storyDetails.fontSize),
        fontWeight: String(storyDetails.fontWeight),
        aiLetteringLanguageId: storyDetails.aiLetteringLanguageId,
        dialogueColor: storyDetails.dialogueColor,
        dialogueFontStyle: storyDetails.dialogueFontStyle,
        bubbleFillColor: storyDetails.bubbleFillColor,
        bubbleStrokeColor: storyDetails.bubbleStrokeColor,
      });
      setBorderConfig({
        borderColor: String(storyDetails.borderColor),
        borderType: String(storyDetails.borderType),
        borderWeight: Number(storyDetails.borderWeight),
      });
    }
  }, [storyDetails]);

  useEffect(() => {
    if (characterNameRef.current) {
      const width = characterNameRef.current.offsetWidth;
      setIsTooltipVisible(width > 50);
    }
  }, [storyDetails]);

  const handleResizeTextarea = (textareaRef: React.RefObject<HTMLTextAreaElement>) => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTitleStory(e.target.value);
    handleResizeTextarea(titleTextareaRef);
  };

  const handleChapterName = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUpdatedChapterTitle(e.target.value);
    handleResizeTextarea(chapterNameRef);
  };

  const goToViewImage = (id: number) => {
    router.push({
      pathname: `/ai-management/image-3/${idStory3}/detail-image/${id}`,
    });
  };

  const goToPreviewImage = (id: number) => {
    window.open(`/ai-management/image-3/${idStory3}/detail-image/preview/${id}`, "_blank");
  };

  const handleEditChapterTitle = (chapterId: number, currentTitle: string) => {
    setEditingChapterId(chapterId);
    setUpdatedChapterTitle(currentTitle);
  };

  const handleSaveChapterTitle = async (chapterId: number) => {
    if (!idStory3 || !updatedChapterTitle.trim()) return;

    // Check if the new chapter name does not change
    const currentChapter = chapterDetails.find((chapter) => chapter.id === chapterId);
    if (currentChapter?.title === updatedChapterTitle.trim()) {
      setEditingChapterId(null);
      setUpdatedChapterTitle("");
      return;
    }

    setLoading(true);
    try {
      const response = await AiImage3Service.changeChapterName3(chapterId, {
        title: updatedChapterTitle,
      });

      if (response) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Successfully",
            description: "Chapter title updated successfully",
            type: "success",
          })
        );

        setChapterDetails((prev) =>
          prev.map((chapter) =>
            chapter.id === chapterId ? { ...chapter, title: updatedChapterTitle } : chapter
          )
        );

        setEditingChapterId(null);
        setUpdatedChapterTitle("");
      }
    } catch (error) {
      console.error(error);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Failed to update chapter title",
          type: "danger",
        })
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: IColumn<IResChapter3>[] = [
    {
      title: "Chapter",
      dataIndex: "chapter",
      render: (text) => {
        const formattedChapter = Number(text).toString().padStart(2, "0");
        return <p className="font-primary text-[14px]">{formattedChapter}</p>;
      },
      customHeaderTable: "w-[50px]",
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Chapter Name",
      dataIndex: "title",
      render: (_text, item) => {
        if (!item) return null;

        const isEditing = editingChapterId === item.id;

        return (
          <>
            {item.status === Status.Generating ? (
              <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                <LoadingIcon className="fill-icon-disabled animate-spin" />
              </div>
            ) : (
              <div className="w-full text-[14px]">
                <>
                  {isEditing ? (
                    <div className="flex items-center gap-2 w-full ">
                      <textarea
                        ref={chapterNameRef}
                        className="border p-2 rounded-lg w-full outline-none overflow-hidden"
                        value={updatedChapterTitle}
                        onChange={handleChapterName}
                        rows={1}
                      />
                      <Button onClick={() => handleSaveChapterTitle(item.id)}>
                        <CheckedSumIcon />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center w-full justify-center gap-[5px]">
                      <p className="whitespace-pre-wrap text-[14px]">{item.title}</p>
                      <Button onClick={() => handleEditChapterTitle(item.id, item.title)}>
                        <EditSumIcon />
                      </Button>
                    </div>
                  )}
                </>
              </div>
            )}
          </>
        );
      },
      customHeaderTable: "w-[20%]",
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Creation Date",
      dataIndex: "createdAt",
      sortable: true,
      render: (text, item) => {
        const date = item?.createdAt;
        return moment(date).format("YYYY-MM-DD HH:mm");
      },
      customHeaderTable: "w-[270px]",
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Recent Edit Date",
      dataIndex: "updatedAt",
      sortable: true,
      render: (text, item) => {
        const date = item?.latestChapterUpdatedAt || item?.updatedAt;
        return moment(date).format("YYYY-MM-DD HH:mm");
      },
      customHeaderTable: "w-[250px]",
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },

    {
      title: "",
      render: (_text, item) => {
        if (!item) return null;

        return (
          <div className="flex flex-row items-center gap-2">
            {item.status === Status.Generating ? (
              <Button className="btn btn-primary btn-md h-[30px]">Uploading</Button>
            ) : (
              <>
                {item.file ? (
                  <a
                    href={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                      item.file
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="btn btn-primary btn-md h-[30px]">View File</Button>
                  </a>
                ) : (
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg  text-[14px]"
                    onClick={() => {
                      if (item.id) {
                        setSelectedChapterId(item.id);
                        setIsUploadModalOpen(true);
                      }
                    }}
                  >
                    Upload file
                  </Button>
                )}
              </>
            )}
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "",

      render: (_text, item) => {
        if (!item) return null;
        return (
          <div className="flex flex-row items-center gap-2 ">
            <div>
              <Button
                className="btn btn-primary btn-md h-[30px]"
                onClick={() => goToViewImage(item.id)}
              >
                View Image
              </Button>
              {/* {item.warning && (
                  <Tooltip
                    className="text-[12px] w-[270px] bg-white"
                    message={item.warning as string}
                    position="center"
                  >
                    <IconNote />
                  </Tooltip>
                )} */}
            </div>
          </div>
        );
      },
      customWrapper: "!justify-start",
      customHeaderTable: "w-[120px]",
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "",

      render: (_text, item) => {
        if (!item) return null;
        return (
          <div className="flex flex-row items-center gap-2 ">
            <div>
              <Button
                className="btn btn-primary btn-md h-[30px]"
                onClick={() => goToPreviewImage(item.id)}
              >
                Preview
              </Button>
            </div>
          </div>
        );
      },
      customWrapper: "!justify-start",
      customHeaderTable: "w-[120px]",
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Admin",
      dataIndex: "admin",
      render: (_text, item) => {
        return <p>{item?.admin?.username}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Total Cuts",
      dataIndex: "totalCuts",
      render: (text) => {
        if (!text) return <p>0</p>;
        return <p>{Number(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Cuts Generated",
      dataIndex: "cutsGenerated",
      render: (text) => {
        if (!text) return <p>0</p>;
        return <p>{Number(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Cuts Generating",
      dataIndex: "cutsGenerating",
      render: (text) => {
        if (!text) return <p>0</p>;
        return <p>{Number(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "Not Generated",
      dataIndex: "notGenerated",
      render: (text) => {
        if (!text) return <p>0</p>;
        return <p>{Number(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
    {
      title: "",

      render: (_text, item) => {
        if (!item) return null;
        return (
          <Button onClick={() => handleOpenConfirmDeleteChapter(item.id)}>
            <DeleteOutlineIcon />
          </Button>
        );
      },
      customClassTd: "!py-[5px] h-[42px] !px-[10px]",
    },
  ];

  const fetchStoryDetails = async (id: number) => {
    setLoading(true);

    try {
      const response = await AiImage3Service.getStoryById3(id);
      setStoryDetails(response.data.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const fetchAllCharactersFlux = useCallback(async () => {
    if (idStory3 === undefined) return;
    try {
      setLoading(true);
      const res = await TestingService.allCharacterTrainedByType(EAiWebtoonCharacterType.FLUX);
      setAllCharactersFlux(res.data.data);
    } catch (error: unknown) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, [idStory3]);
  const fetchAllCharactersSDXL = useCallback(async () => {
    if (idStory3 === undefined) return;
    try {
      setLoading(true);
      const res = await TestingService.allCharacterTrainedByType(EAiWebtoonCharacterType.SDXL);
      setAllCharactersSDXL(res.data.data);
    } catch (error: unknown) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, [idStory3]);

  const fetchChapter = useCallback(
    async (id: number) => {
      if (!id) return;
      try {
        const params = {
          search: searchKeyword,
          fromTime: fromDate,
          toTime: toDate,
          searchBy: selectedSearchType,
          searchByTime: selectedTimeType,
        };

        const response = await AiImage3Service.getChapter3(id, params);
        if (response) {
          setChapterDetails(response.data.data);
        }
      } catch (error) {
        console.error(error);
      }
    },
    [fromDate, searchKeyword, selectedSearchType, selectedTimeType, toDate]
  );

  const fetchChapterInterval = useCallback(
    async (id: number) => {
      if (!id) return;
      try {
        const params = {
          search: searchKeyword,
          fromTime: fromDate,
          toTime: toDate,
          searchBy: selectedSearchType,
          searchByTime: selectedTimeType,
          ...(filters.sortBy && {
            sortBy: filters.sortBy,
            direction: filters.direction,
          }),
        };

        const response = await AiImage3Service.getChapter3(id, params);
        if (response) {
          setChapterDetails(response.data.data);
          setIsNotFoundChapter(false);
        }
      } catch (error: any) {
        const notFound = error?.response?.data?.type === "ai-webtoon-story/not-found";
        console.error(error);
        setIsNotFoundChapter(notFound);
      }
    },
    [
      searchKeyword,
      fromDate,
      toDate,
      selectedSearchType,
      selectedTimeType,
      filters.sortBy,
      filters.direction,
    ]
  );

  const handleSaveTitle = async () => {
    if (idStory3 === undefined) return;

    setLoading(true);
    try {
      const data = { title: titleStory };
      const response = await AiImage3Service.updateTitleStory3(Number(idStory3), data);
      if (response) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Successfully",
            description: "Saved title successfully",
            type: "success",
          })
        );
        setStoryDetails((prev) => (prev === null ? null : { ...prev, title: data.title }));
      }
    } catch (error) {
      console.error(error);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Save error",
          type: "danger",
        })
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChapter = useCallback(
    async (chapterId: number) => {
      if (!idStory3) {
        return;
      }

      setLoading(true);
      try {
        const res = await AiImage3Service.deleteChapter3(chapterId);
        if (res) {
          fetchChapter(Number(idStory3));
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Successfully",
              description: "Chapter deleted successfully",
              type: "success",
            })
          );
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
              description: "Error delete chapter",
              type: "danger",
            })
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [idStory3, fetchChapter, dispatch]
  );

  const handleOpenConfirmDeleteChapter = useCallback(
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this chapter?",
          onActionHandler: () => handleDeleteChapter(id),
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handleDeleteChapter]
  );

  const handleAddChapter = async (title: string, chapter: number) => {
    if (!idStory3) return;

    setLoading(true);
    try {
      const data = await AiImage3Service.addChapter3(Number(idStory3), { title, chapter });

      if (data) {
        setIsModalOpen(false);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Successfully",
            description: "Chapter created successfully",
            type: "success",
          })
        );
        fetchChapter(Number(idStory3));
      }
    } catch (error) {
      setIsModalOpen(false);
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
            description: "Error creating chapter",
            type: "danger",
          })
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    if (idStory3 === undefined) return;
    Promise.all([fetchChapter(Number(idStory3)), fetchStoryDetails(Number(idStory3))]).finally(
      () => {
        setLoading(false);
      }
    );
  }, [fetchChapter, idStory3, router.query]);

  useEffect(() => {
    if (storyDetails) {
      setTitleStory(storyDetails.title || "");
    }
  }, [storyDetails]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchChapterInterval(Number(idStory3));
    }, 5000);

    return () => clearInterval(intervalId);
  }, [fetchChapterInterval, idStory3]);

  const handleSortTable = (field: string) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      sortBy: field as TUserSortBy,
      direction:
        filters.sortBy !== field ? filters.direction : filters.direction === "ASC" ? "DESC" : "ASC",
    }));
  };

  useEffect(() => {
    fetchChapterInterval(Number(idStory3));
  }, [filters]);

  useEffect(() => {
    handleResizeTextarea(titleTextareaRef);
  }, [titleStory]);

  useEffect(() => {
    handleResizeTextarea(chapterNameRef);
  }, [updatedChapterTitle]);

  useEffect(() => {
    Promise.all([fetchAllCharactersFlux(), fetchAllCharactersSDXL()]);
  }, [fetchAllCharactersFlux, fetchAllCharactersSDXL]);

  const handleBack = () => {
    const page = Number(sessionStorage.getItem("pageImage3")) || 1;
    const size = user ? Number(Cookies.get(`perPage3_${user.id}`)) || 50 : 50;

    if (page > 1 || size !== 50) {
      router.push(`/ai-management/image-3?page=${page}&size=${size}`);
    } else {
      router.push("/ai-management/image-3");
    }
  };

  const settings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    nextArrow: (
      <NextArrow disabled={currentSlide === (storyDetails?.characters?.length ?? 0) - 4} />
    ),
    prevArrow: <PrevArrow disabled={currentSlide === 0} />,
    beforeChange: (current: number, next: number) => setCurrentSlide(next),
  };
  const handleSearch = useCallback(() => {
    setSearchKeyword(searchInput.trim());
  }, [searchInput]);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    },
    [handleSearch]
  );
  const fromDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: toDate ? moment(toDate).valueOf() : moment().valueOf(),
      maxDate: toDate ? moment(toDate).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"),
    };
  }, [toDate]);

  const toDatePicker = useMemo(() => {
    return {
      minValue: moment(fromDate).valueOf(),
      minDate: moment(fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [fromDate]);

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

  const handleSaveFontSettings = async (settings: FontSettings) => {
    if (!idStory3) return;

    setLoading(true);
    try {
      const response = await AiImage3Service.updateFont3(Number(idStory3), settings);
      if (response) {
        setFontSettings(settings);
        setIsDialogueFontModalOpen(false);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Successfully",
            description: "Font settings updated successfully",
            type: "success",
          })
        );
        // Refresh story details to get updated font settings
        await fetchStoryDetails(Number(idStory3));
      }
    } catch (error) {
      console.error(error);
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
            description: "Save failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBoderSettings = useCallback(
    async (params: IBorderConfig) => {
      if (!idStory3) return;

      setLoading(true);
      try {
        const response = await AiImage3Service.updateBorderConfig(Number(idStory3), params);
        if (response) {
          setBorderConfig(params);
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Successfully",
              description: "Border settings updated successfully",
              type: "success",
            })
          );
          await fetchStoryDetails(Number(idStory3));
        }
      } catch (error) {
        console.error(error);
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
              description: "Save failed",
              type: "danger",
            })
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [idStory3]
  );

  if (loading) {
    return (
      <div className={cn("h-screen justify-center items-center flex")}>
        <div className="w-[54px] h-[57px] animate-spin ">
          <LoadingIcon />
        </div>
      </div>
    );
  }

  if (isNotFoundChapter) return <NotFound linkGoBack="/ai-management/image-3" />;

  return (
    <div className="grid grid-cols-none grid-rows-[80px_120px_80px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Generate Image{" >"} {storyDetails?.title}
        {" >"} Chapter Listing
      </div>
      <div className="flex justify-between  items-center ">
        <div className="flex items-center gap-[15px] ">
          Title:
          <textarea
            ref={titleTextareaRef}
            className="w-[300px] min-h-[40px] border-[1px] p-2 rounded-lg font-input outline-none text-[#171717]/90 input-border overflow-hidden"
            value={titleStory}
            onChange={handleTitleChange}
            placeholder="Enter title here"
            rows={1}
          />
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg text-[14px]"
            onClick={handleSaveTitle}
            disabled={!titleStory}
          >
            Save
          </Button>
        </div>
        <div className="w-[400px] ml-[50px] mr-[50px]">
          <SlickSlider {...settings} className="h-[70px]">
            {storyDetails?.characters.map((item) => {
              const allCharactersCombined = [...allCharactersFlux, ...allCharactersSDXL];
              const characterDetails = allCharactersCombined.find(
                (c) => c.id === Number(item.characterId)
              );
              const characterName = item?.character || "";
              const textWidth = measureTextWidth(characterName, "14px Arial"); // Adjust font as needed

              return (
                <div key={item.characterId} className="text-center px-2">
                  <div className="flex flex-col items-center gap-2">
                    {characterDetails?.avatar ? (
                      <img
                        src={characterDetails?.avatar}
                        alt={characterName}
                        width="60px"
                        height="60px"
                        className="rounded-full h-[60px] w-[60px] object-contain"
                      />
                    ) : (
                      <div className="w-[60px] h-[60px] flex items-center justify-center rounded-full">
                        <RandomIcon />
                      </div>
                    )}
                    {textWidth > 50 ? (
                      <Tooltip
                        message={characterName}
                        className="text-[12px] overflow-visible z-50"
                        suffixClassName=" !w-2 !h-2"
                        contentClassName="!mb-6"
                      >
                        <span
                          className="text-sm text-gray-700 truncate"
                          style={{
                            maxWidth: "50px",
                            display: "inline-block",
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {characterName}
                        </span>
                      </Tooltip>
                    ) : (
                      <span className="text-sm text-gray-700 truncate">{characterName}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </SlickSlider>
        </div>
        <div className="flex items-center gap-[15px] ">
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg text-[14px]"
            disabled={loading}
            onClick={() => setIsOpenBordersSetting(true)}
          >
            Borders Setting
          </Button>
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg text-[14px]"
            onClick={() => setIsDialogueFontModalOpen(true)}
          >
            Image Edit Setting
          </Button>
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg text-[14px]"
            onClick={() => router.push(`/ai-management/image-3/${idStory3}/choose-character`)}
          >
            Choose Characters
          </Button>

          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg  text-[14px]"
            onClick={() => setIsModalOpen(true)}
          >
            Add Chapter
          </Button>
        </div>
      </div>
      <div className="relative flex items-center gap-2">
        <SelectBox
          options={typeSearch}
          onChange={(value: string | number) => setSelectedTimeType(value.toString())}
          defaultValue={selectedTimeType}
          customClassName="text-[14px] !w-[250px] !border-[1px]"
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={fromDate}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => setFromDate(e.target.value)}
          onBlur={(e) => handleBlurInput(e.target.value, "from")}
          placeholder="From"
          required={true}
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={toDate}
          min={toDatePicker.minDate}
          // max={toDatePicker.maxDate}
          onChange={(e) => setToDate(e.target.value)}
          onBlur={(e) => handleBlurInput(e.target.value, "to")}
          placeholder="To"
          required={true}
        />
        <SelectBox
          options={listTypeSearch}
          onChange={(value: string | number) => setSelectedSearchType(value.toString())}
          defaultValue={selectedSearchType}
          customClassName="text-[14px] !w-[150px] !border-[1px]"
        />
        <div className="relative w-[250px]">
          <Input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value.trim())}
            className="px-3 py-[6px] pl-9 border rounded-lg w-full"
            onKeyPress={handleKeyPress}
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
      <div className="col-span-1">
        <Table
          columns={columns}
          data={chapterDetails}
          displayIndexNumber={false}
          textNoDataSearch="No admin account found for this search"
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
          showPagination={false}
          loading={loading}
          handleSort={handleSortTable}
          filter={filters}
        />
        <div className="flex justify-center mt-10 gap-[30px]">
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg  w-[120px] text-[14px]"
            onClick={handleBack}
          >
            Go Back
          </Button>
        </div>
      </div>

      <AddChapterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddChapter}
      />

      <UploadFileModal3
        chapterId={Number(selectedChapterId)}
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setSelectedChapterId(null);
        }}
        onSave={() => {
          setIsUploadModalOpen(false);
          setSelectedChapterId(null);
        }}
      />

      <ViewFile
        isOpen={isFileModalOpen}
        onClose={() => setIsFileModalOpen(false)}
        fileUrl={fileToView}
        fileName={fileName}
      />

      <DialogueFontModal
        isOpen={isDialogueFontModalOpen}
        onClose={() => setIsDialogueFontModalOpen(false)}
        onSave={handleSaveFontSettings}
        initialSettings={fontSettings}
      />

      <ModalBordersSetting
        isOpen={isOpenBordersSetting}
        onClose={() => setIsOpenBordersSetting(false)}
        onConfirm={handleSaveBoderSettings}
        borderConfig={borderConfig}
      />
    </div>
  );
};

export default ListChapById3;
