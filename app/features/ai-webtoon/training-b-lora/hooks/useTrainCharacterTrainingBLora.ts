import { CharacterService } from "@/app/API/CharacterService";
import {
  DataWaitingAndOrderNumber,
  IResDetailCharacter,
  TypeTraining,
} from "@/app/API/CharacterService.type";
import { GENDER_OPTIONS, PAGE_LIMIT_ADMIN_COMPANY, STATUS_OPTIONS } from "@/app/constants/constant";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import axios, { AxiosError } from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";

// Constants

interface Filters {
  page: number;
  size: number;
  total: number;
}

export interface ISearchParamsTrainingBLora {
  status: string;
  gender: string;
  keyword: string;
}

export const useTrainCharacterTrainingBLora = () => {
  const router = useRouter();
  const { query } = router;
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const savedSize = useMemo(
    () => (user ? Cookies.get(`perPageTraining_${user.id}`) : null),
    [user]
  );

  const [filters, setFilters] = useState<Filters>({
    page: Number(query.page) || 1,
    size: Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
  });

  const [loading, setLoading] = useState(false);
  const [listTraining, setListTraining] = useState<IResDetailCharacter[]>([]);
  const [dataWaitingAndOrderNumber, setDataWaitingAndOrderNumber] = useState<
    DataWaitingAndOrderNumber[]
  >([]);
  const [searchParams, setSearchParams] = useState<ISearchParamsTrainingBLora>({
    status: STATUS_OPTIONS[0].value,
    gender: GENDER_OPTIONS[0].value,
    keyword: "",
  });
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(null);

  const currentPage = useMemo(() => filters.page, [filters.page]);
  const limit = useMemo(() => filters.size, [filters.size]);

  const getStatusStyle = useCallback((status: string, percent?: number, order?: number) => {
    const statusStyles = {
      new: { label: "New", style: "bg-[#2E2E2E]" },
      ready: { label: "Ready", style: "bg-[#65a30d]" },
      training: {
        label: `Training ${percent}%`,
        style: "bg-[#1870C0]",
      },
      waiting: {
        label: order ? `Waiting ${order}` : "Waiting",
        style: "bg-[#F58300]",
      },
      syncing: {
        label: "Syncing",
        style: "bg-[#8C26E5]",
      },
    };

    return statusStyles[status as keyof typeof statusStyles] || {};
  }, []);

  const handleMouseEnter = useCallback((id: number) => {
    setHoveredRow(id);
    setSelectedRow(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredRow(null);
  }, []);

  const handleChangePage = useCallback(
    (page: number) => {
      if (!user) return;
      sessionStorage.setItem("trainingListPage", String(page));
      setFilters((prev) => ({ ...prev, page }));
    },
    [user]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      if (!user) return;

      Cookies.set(`perPageTraining_${user.id}`, String(size));
      setFilters((prev) => ({ ...prev, size, page }));
    },
    [user]
  );

  const fetchTrainingData = useCallback(
    async (
      params: {
        limit: number;
        page: number;
        type: TypeTraining;
        gender?: string;
        status?: string;
        name?: string;
      },
      showLoading: boolean
    ) => {
      try {
        if (showLoading) setLoading(true);
        const res = await CharacterService.getListTraining(params);
        return {
          data: res.data.data.data,
          waitingData: res.data.data.dataWaitingAndOrderNumber,
          total: res.data.data.total,
        };
      } catch (error) {
        console.error("Error fetching training list:", error);
        throw error;
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    []
  );

  const fetchListTraining = useCallback(
    async (showLoading: boolean) => {
      try {
        const { data, waitingData, total } = await fetchTrainingData(
          {
            limit: limit,
            page: currentPage,
            gender: searchParams.gender,
            type: TypeTraining.B_LORA_STYLE,
            ...(searchParams.gender && { gender: searchParams.gender }),
            ...(searchParams.status && { status: searchParams.status }),
            ...(searchParams.keyword && { name: searchParams.keyword }),
          },
          showLoading
        );

        setListTraining(data);
        setDataWaitingAndOrderNumber(waitingData);
        setFilters((prev) => ({ ...prev, total }));
      } catch (error) {
        setLoading(false);
      }
    },
    [limit, currentPage, searchParams, fetchTrainingData]
  );

  const handleSearch = useCallback(() => {
    setFilters((prev) => ({ ...prev, page: 1 }));
  }, []);

  const handleDeleteCharacterTraining = useCallback(
    async (id: number) => {
      try {
        await CharacterService.deleteCharacterTraining(id);
        await fetchListTraining(false);

        dispatch(
          toastMessageActions.addToastMessage({
            title: "Character deleted successfully",
            type: "success",
          })
        );
      } catch (error) {
        console.error("Error deleting character:", error);

        const message = axios.isAxiosError(error)
          ? error?.response?.data?.message.message
          : "Delete failed";

        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: message,
            type: "danger",
          })
        );
      }
    },
    [dispatch, fetchListTraining]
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
          customClassnameContent: "!text-[18px] text-center whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handleDeleteCharacterTraining]
  );

  useEffect(() => {
    if (!user) return;

    const savedSize = Cookies.get(`perPageTraining_${user.id}`);
    const newSize = savedSize ? Number(savedSize) : PAGE_LIMIT_ADMIN_COMPANY;

    setFilters((prev) => ({
      ...prev,
      size: newSize,
      page: Number(query.page) || prev.page,
    }));
  }, [query.page, user]);

  useEffect(() => {
    const savedPage = sessionStorage.getItem("trainingListPage");
    if (savedPage) {
      setFilters((prev) => ({ ...prev, page: Number(savedPage) }));
      sessionStorage.removeItem("trainingListPage");
    }

    const savedRowId = sessionStorage.getItem("selectedRowTrainingId");
    if (savedRowId) {
      setSelectedRow(Number(savedRowId));
      sessionStorage.removeItem("selectedRowTrainingId");
    }

    return () => {
      sessionStorage.removeItem("trainingId");
    };
  }, []);

  useEffect(() => {
    fetchListTraining(true);

    const intervalId = setInterval(() => fetchListTraining(false), 6000);
    return () => clearInterval(intervalId);
  }, [fetchListTraining]);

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
        fetchListTraining(false);
      }
    } catch (error) {
      console.error("Error canceling training:", error);
      if (error instanceof AxiosError) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: (error.response?.data?.message as string[]).join("\n"),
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

  return {
    filters,
    loading,
    listTraining,
    dataWaitingAndOrderNumber,
    searchParams,
    hoveredRow,
    selectedRow,
    getStatusStyle,
    handleMouseEnter,
    handleMouseLeave,
    handleChangePage,
    handleChangeItemPerPage,
    setSearchParams,
    handleSearch,
    handleOpenConfirmDeleteCharacterTraining,
    selectedCharacterId,
    setSelectedCharacterId,
    showCancelModal,
    setShowCancelModal,
    currentPage,
    limit,
    handleCancelTraining,
  };
};
