import { CharacterService } from "@/app/API/CharacterService";
import { useAppDispatch } from "@/app/hooks/common";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { SamplePageService } from "../services/SamplePageService";
import { AiWebtoonModel } from "../types/SampleTypes";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { modalSliceActions } from "@/app/features/modal/modal";

export const listTypeDate = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export const useSamplePage = () => {
  const { query } = useRouter();
  const characterId = Number(query.characterId);
  const [idApplying, setIdApplying] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isReadyToApply, setIsReadyToApply] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [sampleDetails, setSampleDetails] = useState<AiWebtoonModel[]>([]);
  const dispatch = useAppDispatch();

  const showToast = useCallback(
    (title: string, type: "success" | "danger") => {
      dispatch(toastMessageActions.addToastMessage({ title, description: "", type }));
    },
    [dispatch]
  );
  const fetchDetailCharacter = useCallback(async () => {
    try {
      const resCharacter = await CharacterService.getCharacterById(characterId);
      setIsReadyToApply(resCharacter.data.data.status === "ready");
      setIsSyncing(resCharacter.data.data.status === "syncing");
    } catch (err) {
      console.error("Error fetching character detail:", err);
    }
  }, [characterId]);

  const fetchSampleDetails = useCallback(
    async (showLoading = true) => {
      if (!characterId) return;
      if (showLoading) setLoading(true);
      try {
        const res = await SamplePageService.getDetailSampleById(characterId);
        setSampleDetails(res.data.data);
      } catch (err) {
        console.error("Error fetching sample details:", err);
      } finally {
        setLoading(false);
      }
    },
    [characterId]
  );

  const applySample = useCallback(
    async (sampleId: number) => {
      setIsApplying(true);
      setIsSyncing(true);
      setIsReadyToApply(false);
      setIdApplying(sampleId);
      try {
        await SamplePageService.applySample(sampleId);
        showToast("Apply successfully", "success");
      } catch (err: any) {
        console.error("Error applying sample:", err);
        showToast(err?.response?.data?.message || "Apply failed", "danger");
      } finally {
        await fetchSampleDetails(false);
        setIsApplying(false);
      }
    },
    [fetchSampleDetails, showToast]
  );

  const confirmApplySample = useCallback(
    (sampleId: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to apply this sample?",
          onActionHandler: () => applySample(sampleId),
          confirmText: "Apply",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center whitespace-pre-wrap",
        })
      );
    },
    [dispatch, applySample]
  );

  useEffect(() => {
    if (!characterId) return;
    const fetchData = async () => {
      await Promise.all([fetchSampleDetails(), fetchDetailCharacter()]);
    };

    fetchData();
  }, [characterId, fetchSampleDetails, fetchDetailCharacter]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchDetailCharacter();
    }, 3000);
    return () => clearInterval(intervalId);
  }, [fetchDetailCharacter]);

  return {
    sampleDetails,
    loading,
    isApplying,
    fetchSampleDetails,
    confirmApplySample,
    isReadyToApply,
    isSyncing,
    idApplying,
  };
};
