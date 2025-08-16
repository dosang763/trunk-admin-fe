import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { LetteringService } from "../services/LetteringService";
import { LetteringItem, LetteringQueryParams } from "../services/LetteringService.type";
import { useLetteringManagerPage } from "./useLetteringManagerPage";
import { PAGE_LIMIT_ADMIN_COMPANY } from "@/app/constants/constant";

export function useLetteringPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { query } = router;
  const { user } = useAppSelector((state) => state.auth);
  const savedSize = user ? Cookies.get(`perPage3_${user.id}`) : null;
  const [loading, setLoading] = useState(false);
  const [limitPage, setLimitPage] = useState(Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY);
  const [currentPage, setCurrentPage] = useState(Number(query.page) || 1);
  const [totalPage, setTotalPage] = useState(1);
  const [dataLettering, setDataLettering] = useState<LetteringItem[]>([]);
  const [listDeleteChecked, setListDeleteChecked] = useState<number[]>([]);
  const [filters, setFilters] = useState({
    page: Number(query.page) || 1,
    size: Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
  });

  const { languages, letteringTypes } = useLetteringManagerPage();

  const [searchParams, setSearchParams] = useState({
    name: "",
    classification: "all",
    aiLetteringLanguageId: "1",
    aiLetteringTypeId: "-1",
    startTime: "",
    endTime: "",
  });

  const fetchListLettering = useCallback(async () => {
    try {
      setLoading(true);

      const { name, classification, aiLetteringLanguageId, aiLetteringTypeId, startTime, endTime } =
        searchParams;

      const params: LetteringQueryParams = {
        page: currentPage,
        limit: limitPage,
        ...(name && { name }),
        ...(classification && { classification }),
        ...(aiLetteringLanguageId && { aiLetteringLanguageId: Number(aiLetteringLanguageId) }),
        ...(aiLetteringTypeId &&
          aiLetteringTypeId !== "-1" && { aiLetteringTypeId: Number(aiLetteringTypeId) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
      };

      const res = await LetteringService.getListLettering(params);
      if (res.data) {
        setDataLettering(res.data.data.data);
        setTotalPage(res.data.data.total);
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchParams, limitPage]);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      page: currentPage,
      size: limitPage,
      total: totalPage,
    }));
  }, [limitPage, currentPage, totalPage]);

  useEffect(() => {
    fetchListLettering();
  }, [fetchListLettering]);

  const handleChangePage = useCallback(
    (page: number) => {
      if (!user) return;
      setCurrentPage(page);
      router.replace(
        {
          pathname: router.pathname,
          query: { ...router.query, page },
        },
        undefined,
        { shallow: true }
      );
    },
    [user, router]
  );

  const handleChangeItemPerPage = (size: number, page: number) => {
    if (!user) return;
    setLimitPage(size);
    setCurrentPage(page);
    Cookies.set(`perPage3_${user.id}`, String(size));

    router.replace(
      {
        pathname: router.pathname,
        query: { ...router.query, size, page },
      },
      undefined,
      { shallow: true }
    );
  };

  useEffect(() => {
    if (currentPage !== 1) {
      handleChangePage(1);
    }
  }, [searchParams]);

  const handDeleteLetterings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await LetteringService.deleteLetterings(listDeleteChecked);

      if (response) {
        setListDeleteChecked([]);
        fetchListLettering();
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Deleted successfully",
            description: "",
            type: "success",
          })
        );
      }
    } catch (error) {
      console.error("Error fetching story list:", error);

      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: (error.response?.data as any).message,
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
    } finally {
      setLoading(false);
    }
  }, [dispatch, fetchListLettering, listDeleteChecked]);

  const handleOpenConfirmDelete = useCallback(
    (id: number, key: any) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete?",
          onActionHandler: () => handDeleteLetterings(),
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [dispatch, handDeleteLetterings]
  );

  return {
    loading,
    setLoading,
    limitPage,
    setLimitPage,
    currentPage,
    setCurrentPage,
    searchParams,
    setSearchParams,
    handleChangePage,
    handleChangeItemPerPage,
    dataLettering,
    setDataLettering,
    filters,
    setFilters,
    setListDeleteChecked,
    listDeleteChecked,
    handleOpenConfirmDelete,
    languages,
    letteringTypes,
  };
}
