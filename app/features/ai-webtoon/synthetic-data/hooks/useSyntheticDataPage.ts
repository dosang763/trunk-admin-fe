import { PAGE_LIMIT_ADMIN_COMPANY } from "@/app/constants/constant";
import { AiWebtoonSyntheticDataType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SyntheticDataPageService } from "../services/SyntheticDataPageService";
import { IResListListSyntheticData } from "../types/SyntheticDataTypes";

interface Filters {
  page: number;
  size: number;
  total: number;
}

export const useSyntheticDataPage = () => {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const [isModalOpenNewStory, setIsModalOpenNewStory] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<IResListListSyntheticData[]>([]);
  const [filters, setFilters] = useState<Filters>({
    page: Number(router.query.page) || 1,
    size:
      Number(user ? Cookies.get(`perPageTraining_${user.id}`) : null) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
  });

  const currentPage = useMemo(() => filters.page, [filters.page]);
  const limit = useMemo(() => filters.size, [filters.size]);

  const closeNewStoryModal = useCallback(() => {
    setIsModalOpenNewStory(false);
  }, []);

  const handleMouseEnter = useCallback((id: number) => {
    setHoveredRow(id);
    setSelectedRow(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredRow(null);
  }, []);

  const fetchListSyntheticData = useCallback(
    async (showLoading: boolean) => {
      try {
        if (showLoading) setLoading(true);
        const { data } = await SyntheticDataPageService.getStories({
          limit: limit,
          page: currentPage,
        });

        setData(data.data.data);
        setFilters((prev) => ({ ...prev, total: data.data.total }));
      } catch (error) {
        console.error("Error fetching synthetic data:", error);
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [currentPage, limit]
  );

  useEffect(() => {
    if (!user) return;

    const savedSize = Cookies.get(`perPageTraining_${user.id}`);
    const newSize = savedSize ? Number(savedSize) : PAGE_LIMIT_ADMIN_COMPANY;

    setFilters((prev) => ({
      ...prev,
      size: newSize,
      page: Number(router.query.page) || prev.page,
    }));
  }, [router.query.page, user]);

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
    fetchListSyntheticData(true);

    const intervalId = setInterval(() => fetchListSyntheticData(false), 6000);
    return () => clearInterval(intervalId);
  }, [fetchListSyntheticData]);

  useEffect(() => {
    if (!user) return;
    fetchListSyntheticData(false);
  }, [limit, currentPage, fetchListSyntheticData, user]);

  const handleNewStorySave = useCallback(
    async (storyName: string) => {
      try {
        const res = await SyntheticDataPageService.createStory(storyName);
        if (res) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Success",
              description: "Add New Story successfully",
              type: "success",
            })
          );
          fetchListSyntheticData(false);
        }
      } catch (error) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: "Add New Story failed",
            type: "danger",
          })
        );
      } finally {
        setIsModalOpenNewStory(false);
      }
    },
    [dispatch, fetchListSyntheticData]
  );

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

  const goToDetailPage = (characterId: number, type: AiWebtoonSyntheticDataType) => {
    Cookies.set("perPage3", String(limit));
    sessionStorage.setItem("pageImage3", String(currentPage));
    router.push(`/ai-management/synthetic-data/${characterId}?type=${type}`);
  };

  return {
    isModalOpenNewStory,
    setIsModalOpenNewStory,
    hoveredRow,
    selectedRow,
    loading,
    data,
    filters,
    closeNewStoryModal,
    handleMouseEnter,
    handleMouseLeave,
    handleNewStorySave,
    handleChangePage,
    handleChangeItemPerPage,
    goToDetailPage,
  };
};
