import { GenreInfo } from "@/app/features/content/genre/genreType";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import _ from "lodash";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { LetteringService } from "../services/LetteringService";

export function useLetteringManagerPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [languages, setLanguages] = useState<GenreInfo[]>([]);
  const [letteringTypes, setLetteringTypes] = useState<GenreInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchLetteringLanguages = useCallback(async () => {
    try {
      const { data } = await LetteringService.getLetteringLanguage();
      setLanguages(data.data);
    } catch (err) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Failed to fetch lettering languages",
          type: "danger",
        })
      );
    }
  }, [dispatch]);

  const fetchLetteringTypes = useCallback(async () => {
    try {
      const { data } = await LetteringService.getLetteringType();
      setLetteringTypes(data.data);
    } catch (err) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Failed to fetch lettering types",
          type: "danger",
        })
      );
    }
  }, [dispatch]);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([fetchLetteringLanguages(), fetchLetteringTypes()]).finally(() => {
      setIsLoading(false);
    });
  }, [fetchLetteringLanguages, fetchLetteringTypes]);

  const handleCreateLanguage = useCallback(
    async (title: string) => {
      try {
        const res = await LetteringService.addLetteringLanguage({ title });
        if (res.status.toString().startsWith("2")) {
          dispatch(
            toastMessageActions.addToastMessage({ title: "Language created!", type: "success" })
          );
          fetchLetteringLanguages();
        }
      } catch (err) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed to create language",
            type: "danger",
          })
        );
      }
    },
    [dispatch, fetchLetteringLanguages]
  );

  const handleCreateType = useCallback(
    async (title: string) => {
      try {
        const res = await LetteringService.addLetteringType({ title });
        if (res.status.toString().startsWith("2")) {
          dispatch(
            toastMessageActions.addToastMessage({ title: "Type created!", type: "success" })
          );
          fetchLetteringTypes();
        }
      } catch (err) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed to create type",
            type: "danger",
          })
        );
      }
    },
    [dispatch, fetchLetteringTypes]
  );

  const handleDeleteItem = useCallback(
    (
      id: number,
      label: "language" | "type",
      fetchFn: () => void,
      deleteFn: (id: number) => Promise<any>
    ) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: `Are you sure you want to delete this ${label}?`,
          onActionHandler: async () => {
            try {
              const res = await deleteFn(id);
              if (res.status === 200) {
                dispatch(
                  toastMessageActions.addToastMessage({ title: "Deleted", type: "success" })
                );
                fetchFn();
              }
            } catch (err: any) {
              const errorType = err?.response?.data?.type;
              let message = "Something went wrong";

              if (errorType === "webtoon-genres/can-not-delete") {
                message = `There are comics using this ${label}`;
              } else if (errorType === "ai-lettering-language/language-in-use") {
                message = "Language is currently in use.";
              } else if (errorType === "ai-lettering-type/type-in-use") {
                message = "Type is currently in use.";
              }

              dispatch(
                toastMessageActions.addToastMessage({
                  title: message,
                  type: "danger",
                })
              );
            }
          },
        })
      );
    },
    [dispatch]
  );

  const handleDeleteLanguage = useCallback(
    (id: number) =>
      handleDeleteItem(
        id,
        "language",
        fetchLetteringLanguages,
        LetteringService.deleteLetteringLanguage
      ),
    [handleDeleteItem, fetchLetteringLanguages]
  );

  const handleDeleteType = useCallback(
    (id: number) =>
      handleDeleteItem(id, "type", fetchLetteringTypes, LetteringService.deleteLetteringType),
    [handleDeleteItem, fetchLetteringTypes]
  );

  const handleUpdateLanguage = useCallback(async () => {
    try {
      await LetteringService.updateLetteringLanguage({ ids: _.map(languages, "id") });
    } catch (err) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Failed to update languages",
          type: "danger",
        })
      );
    }
  }, [dispatch, languages]);

  const handleUpdateType = useCallback(async () => {
    try {
      await LetteringService.updateLetteringType({ ids: _.map(letteringTypes, "id") });
    } catch (err) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Failed to update types",
          type: "danger",
        })
      );
    }
  }, [dispatch, letteringTypes]);

  const handleUpdateManager = useCallback(async () => {
    try {
      await Promise.all([handleUpdateLanguage(), handleUpdateType()]);
      await Promise.all([fetchLetteringLanguages(), fetchLetteringTypes()]);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Updated successfully!",
          type: "success",
        })
      );
      router.push("/ai-management/lettering");
    } catch (err) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Something went wrong",
          type: "danger",
        })
      );
    }
  }, [
    dispatch,
    handleUpdateLanguage,
    handleUpdateType,
    fetchLetteringLanguages,
    fetchLetteringTypes,
    router,
  ]);

  return {
    languages,
    setLanguages,
    letteringTypes,
    setLetteringTypes,
    isLoading,

    handleCreateLanguage,
    handleCreateType,
    handleDeleteLanguage,
    handleDeleteType,
    handleUpdateManager,
  };
}
