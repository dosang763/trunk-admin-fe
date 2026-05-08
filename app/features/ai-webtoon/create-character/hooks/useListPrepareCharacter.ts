import { PAGE_LIMIT_ADMIN_COMPANY } from "@/app/constants/constant";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import axios from "axios";
import Cookies from "js-cookie";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiCharacterService } from "../services/ListPrepareCharacterService";
import { IReqPrepareCharacter, IResListPrepareCharacter } from "../types/ListPrepareCharacterTypes";

export const useListPrepareCharacter = () => {
  const router = useRouter();
  const { query } = router;
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  // State management
  const savedSize = user ? Cookies.get(`perPageCharacter_${user.id}`) : null;
  const [filters, setFilters] = useState({
    page: Number(query.page) || 1,
    size: Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [dataStory, setDataStory] = useState<IResListPrepareCharacter[]>([]);
  const [limitPage, setLimitPage] = useState(Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY);
  const [currentPage, setCurrentPage] = useState(Number(query.page) || 1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [updatedNote, setUpdatedNote] = useState<string>("");

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  // Search related states
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [selectedSearchType, setSelectedSearchType] = useState<string>("character_name");
  const [selectedGender, setSelectedGender] = useState<string>("");

  const [searchParams, setSearchParams] = useState({
    searchType: "character_name",
    fromDate: fromDate,
    toDate: toDate,
    keyword: searchInput,
    gender: selectedGender,
  });
  // Navigation handlers
  const goToDetailPage = useCallback(
    (recordCharacterId: number) => {
      sessionStorage.setItem("recordCharacterId", String(currentPage));
      sessionStorage.setItem("selectedRowId", String(recordCharacterId));
      router.push(`/ai-management/create-character/${recordCharacterId}`);
    },
    [currentPage, router]
  );

  const goToTrainAiPage = useCallback(
    (trainAiId: number, rowId: number) => {
      sessionStorage.setItem("recordCharacterId", String(currentPage));
      sessionStorage.setItem("selectedRowId", String(rowId));
      router.push(`/ai-management/training-flux/character/${trainAiId}/training?tab=New`);
    },
    [currentPage, router]
  );

  // Status styling
  const getStatusStyle = useCallback((status: string) => {
    switch (status) {
      case "not_generated":
        return { label: "Not Generated", style: "bg-[#2E2E2E]" };
      case "generated":
        return { label: "Generated", style: "bg-[#65a30d]" };
      case "generating":
        return { label: "Generating", style: "bg-[#1870C0]" };
      default:
        return {};
    }
  }, []);

  // Note editing handlers
  const handleResizeTextarea = useCallback((textareaRef: React.RefObject<HTMLTextAreaElement>) => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, []);

  const handleChangeNote = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setUpdatedNote(e.target.value);
      handleResizeTextarea(noteRef);
    },
    [handleResizeTextarea]
  );

  const handleEditChapterTitle = useCallback(
    (itemId: number, currentNote: string) => {
      setEditingNoteId(itemId);
      setUpdatedNote(currentNote);
      setTimeout(() => handleResizeTextarea(noteRef), 0);
    },
    [handleResizeTextarea]
  );

  // Data fetching
  const fetchListCharacter = useCallback(async () => {
    try {
      setLoading(true);
      const params: IReqPrepareCharacter = {
        page: currentPage,
        limit: limitPage,
        search: searchParams.keyword,
        gender: searchParams.gender === "" ? undefined : searchParams.gender,
        fromTime: searchParams.fromDate,
        toTime: searchParams.toDate,
        searchBy: searchParams.searchType || "character_name",
      };
      const res = await AiCharacterService.getListCharacterCreated({ ...params });

      if (res.data) {
        const data = res.data.data.data;
        setDataStory(data);
        setFilters((prev) => ({
          ...prev,
          total: res.data.data.total,
        }));
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Update failed",
            type: "danger",
          })
        );
      }
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    dispatch,
    limitPage,
    searchKeyword,
    selectedGender,
    fromDate,
    toDate,
    searchParams,
  ]);

  const fetchListCharacterInterval = useCallback(async () => {
    try {
      const params: IReqPrepareCharacter = {
        page: currentPage,
        limit: limitPage,
        search: searchParams.keyword,
        gender: searchParams.gender === "" ? undefined : searchParams.gender,
        fromTime: searchParams.fromDate,
        toTime: searchParams.toDate,
        searchBy: searchParams.searchType || "character_name",
      };
      const res = await AiCharacterService.getListCharacterCreated({ ...params });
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
    }
  }, [
    currentPage,
    fromDate,
    searchKeyword,
    selectedGender,
    selectedSearchType,
    limitPage,
    toDate,
    searchParams,
  ]);

  // Search handlers
  const handleSearch = useCallback(() => {
    // setSelectedSearchType(searchParams.searchType);
    // setSelectedGender(searchParams.gender);
    // setFromDate(searchParams.fromDate);
    // setToDate(searchParams.toDate);
    // setSearchKeyword(searchParams.keyword.trim());
    // setCurrentPage(1);
    // setFilters((prev) => ({
    //   ...prev,
    //   page: 1,
    // }));
    // router.replace("/ai-management/create-character");
    fetchListCharacter();
  }, [searchParams, fetchListCharacter]);

  // Row interaction handlers
  const handleMouseEnter = useCallback((id: number) => {
    setHoveredRow(id);
    setSelectedRow(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredRow(null);
  }, []);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    },
    [handleSearch]
  );

  // Date picker configurations
  const fromDatePicker = useMemo(
    () => ({
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: searchParams.toDate ? moment(searchParams.toDate).valueOf() : moment().valueOf(),
      maxDate: searchParams.toDate
        ? moment(searchParams.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    }),
    [searchParams.toDate]
  );

  const toDatePicker = useMemo(
    () => ({
      minValue: moment(searchParams.fromDate).valueOf(),
      minDate: moment(searchParams.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    }),
    [searchParams.fromDate]
  );

  // Date input blur handler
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

  // Character deletion
  const handleDeleteCharacter = useCallback(
    async (id: number) => {
      try {
        const response = await AiCharacterService.deleteCharacter(id);
        if (response) {
          fetchListCharacter();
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
              description: error?.response?.data?.message.message,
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
    [fetchListCharacter, dispatch]
  );

  const handleOpenConfirmDelete = useCallback(
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this character?",
          onActionHandler: () => handleDeleteCharacter(id),
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handleDeleteCharacter]
  );

  // Note update handler
  const handleSaveChapterTitle = useCallback(
    async (recordId: number, currentNote: string, name: string, gender: string) => {
      if (updatedNote === currentNote) {
        setEditingNoteId(null);
        return;
      }
      try {
        setLoading(true);

        const response = await AiCharacterService.updateNote(recordId, {
          note: updatedNote,
          name: name,
          gender: gender,
        });

        if (response) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Note updated successfully",
              description: "",
              type: "success",
            })
          );
          setDataStory((prev) =>
            prev.map((item) => (item.id === recordId ? { ...item, title: updatedNote } : item))
          );
          setEditingNoteId(null);
          fetchListCharacter();
        }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: "Update failed",
              type: "danger",
            })
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [dispatch, fetchListCharacter, updatedNote]
  );

  // Pagination handlers
  const handleChangePage = useCallback(
    (page: number) => {
      if (!user) return;
      setCurrentPage(page);
      if (page > 1) {
        router.push(`/ai-management/create-character?page=${page}&size=${limitPage}`);
      } else {
        router.push("/ai-management/create-character");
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
      Cookies.set(`perPageCharacter_${user.id}`, String(size));
      if (size !== PAGE_LIMIT_ADMIN_COMPANY) {
        router.push(`/ai-management/create-character?size=${size}`);
      } else {
        router.replace("/ai-management/create-character");
      }
      setFilters((prevFilter) => ({
        ...prevFilter,
        size,
        page,
      }));
    },
    [user]
  );

  // New character handler
  const handleNewCharacter = useCallback(
    async (name: string, gender: string) => {
      try {
        const characterData = {
          name,
          gender,
        };

        const response = await AiCharacterService.addPrepareCharacter(characterData);

        if (response) {
          setIsModalOpen(false);
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Create character successfully",
              description: "",
              type: "success",
            })
          );
          fetchListCharacter();
        }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Error",
              description: error?.response?.data?.message.message,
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
      }
    },
    [dispatch, fetchListCharacter]
  );

  // Modal handlers
  const openModal = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  // Effects
  useEffect(() => {
    setCurrentPage(query.page ? Number(query.page) : 1);
  }, [query.page]);

  useEffect(() => {
    if (!user) return;

    // Read values from user-specific cookies when component initializes
    const savedSize = Cookies.get(`perPageCharacter_${user.id}`);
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
    fetchListCharacter();
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchListCharacterInterval();
    }, 5000); // 5000ms = 5 seconds

    return () => clearInterval(intervalId);
  }, [fetchListCharacterInterval]);

  useEffect(() => {
    const savedRowId = sessionStorage.getItem("selectedRowId");
    const savedPageId = sessionStorage.getItem("recordCharacterId");

    if (savedRowId && savedPageId && Number(savedPageId) === currentPage) {
      setSelectedRow(Number(savedRowId));
    } else {
      setSelectedRow(null);
    }
  }, [currentPage]);

  useEffect(() => {
    handleResizeTextarea(noteRef);
  }, [updatedNote, handleResizeTextarea]);

  useEffect(() => {
    sessionStorage.removeItem("recordCharacterId");
  }, []);

  // Return all necessary values and functions
  return {
    // State
    filters,
    loading,
    dataStory,
    limitPage,
    currentPage,
    isModalOpen,
    noteRef,
    editingNoteId,
    updatedNote,
    hoveredRow,
    selectedRow,
    searchInput,
    searchKeyword,
    fromDate,
    toDate,
    selectedSearchType,
    selectedGender,
    searchParams,
    fromDatePicker,
    toDatePicker,

    // Handlers
    goToDetailPage,
    goToTrainAiPage,
    getStatusStyle,
    handleResizeTextarea,
    handleChangeNote,
    handleEditChapterTitle,
    handleMouseEnter,
    handleMouseLeave,
    handleSearch,
    handleKeyPress,
    handleBlurInput,
    handleDeleteCharacter,
    handleOpenConfirmDelete,
    handleSaveChapterTitle,
    handleChangePage,
    handleChangeItemPerPage,
    handleNewCharacter,
    openModal,
    closeModal,

    // Setters
    setSearchParams,
    setUpdatedNote,
    setEditingNoteId,
  };
};
