import { AIChapterService3 } from "@/app/API/AIChapterService3";
import { Character3, Cut, IResGetByIDChapter3 } from "@/app/API/AIChapterService3.type";
import { Button } from "@/app/components/bases/Button";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import ModalDownImage from "@/app/components/ModalDownImage";
import { PreviewItem } from "@/app/components/PreviewItem";
import { SceneConstant } from "@/app/constants/scene";
import { preview3Actions } from "@/app/features/ai-webtoon/preview3/preview3Slice";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { useMergePreviewImagesBySocket } from "@/app/hooks/useMergePreviewImages";
import axios from "axios";
import { throttle } from "lodash";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";

const PreviewPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { idImagePreview } = router.query;
  const [exportType, setExportType] = useState<"jpg" | "png">("jpg");
  const [showExportModal, setShowExportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [listOrderFrame, setListOrderFrame] = useState<Cut[]>([]);
  const [data, setData] = useState<IResGetByIDChapter3>();
  const [useCharacter, setUseCharacter] = useState<Character3[]>([]);
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [isHiddenHeaderFooter, setIsHiddenHeaderFooter] = useState(false);

  const downloadImage = async (imageUrl: string, index: number) => {
    try {
      const response = await fetch(imageUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Failed to get reader from response");
      }

      const chunks: Uint8Array[] = [];

      let done = false;
      while (!done) {
        const { done: isDone, value } = await reader.read();
        done = isDone;

        if (value) {
          chunks.push(value);
        }
      }

      const blob = new Blob(chunks as BlobPart[]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chapter-${parseInt(data?.chapter || "1")}-${index + 1}.${exportType}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error(`Error downloading image ${index + 1}:`, error);
      throw error;
    }
  };

  const exportToImage = async (selectedOption: "image_dialogue" | "edited" | "image") => {
    if (selectedOption === "image_dialogue") {
      if (data?.id) {
        try {
          setIsExporting(true);
          const imageUrls = listOrderFrame
            .filter((frame) => frame.isPreview && frame.id && frame.images[frame.imageIndex]?.image)
            .map(
              (frame) =>
                frame.images[frame.imageIndex]?.finishedImage ||
                frame.images[frame.imageIndex]?.image
            );
          await AIChapterService3.mergePreviewImages({
            chapterId: data.id,
            background: bgColor,
            gap: 100,
            images: imageUrls,
            width: SceneConstant.originalWidth,
            format: exportType,
          });
          console.log("Merge preview images API call completed");
        } catch (error) {
          console.error("Error merging images:", error);
          setShowExportModal(false);
          setIsExporting(false);
        }
      }
    } else if (selectedOption === "edited") {
      if (data?.id) {
        try {
          setIsExporting(true);
          const imageUrls = listOrderFrame
            .filter((frame) => frame.isPreview && frame.id && frame.images[frame.imageIndex]?.image)
            .map(
              (frame) =>
                frame.images[frame.imageIndex]?.editImage || frame.images[frame.imageIndex]?.image
            );

          await AIChapterService3.mergePreviewImages({
            chapterId: data.id,
            background: bgColor,
            gap: 48,
            images: imageUrls,
            width: SceneConstant.originalWidth,
            format: exportType,
          });
        } catch (error) {
          console.error("Error exporting edited image:", error);
          setShowExportModal(false);
          setIsExporting(false);
        }
      }
    } else {
      if (data?.id) {
        try {
          setIsExporting(true);
          const imageUrls = listOrderFrame
            .filter((frame) => frame.isPreview && frame.id && frame.images[frame.imageIndex]?.image)
            .map((frame) => frame.images[frame.imageIndex]?.image);

          await AIChapterService3.mergePreviewImages({
            chapterId: data.id,
            background: bgColor,
            gap: 48,
            images: imageUrls,
            width: SceneConstant.originalWidth,
            format: exportType,
          });
        } catch (error) {
          console.error("Error exporting image:", error);
          setShowExportModal(false);
          setIsExporting(false);
        }
      }
    }
  };

  useMergePreviewImagesBySocket(Number(idImagePreview), async (data) => {
    if (data.images && data.images.length > 0) {
      setIsDownloading(true);
      try {
        const batchSize = 3;
        for (let i = 0; i < data.images.length; i += batchSize) {
          const batch = data.images.slice(i, i + batchSize);
          await Promise.all(
            batch.map((imageUrl, batchIndex) => downloadImage(imageUrl, i + batchIndex))
          );
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.error("Error downloading images:", error);
      } finally {
        setIsDownloading(false);
        setIsExporting(false);
        setShowExportModal(false);
      }
    }
  });

  useEffect(() => {
    if (idImagePreview) {
      AIChapterService3.getById3(Number(idImagePreview)).then((res) => {
        setData(res.data.data);
        setUseCharacter(res.data.data.characters);
        setBgColor(res.data.data.bgColor || "#FFFFFF");
        const frames = [...res.data.data.scenes.flatMap((scene) => scene.cuts)].sort((a, b) => {
          if (a.orderByPreview === null) return 1;
          if (b.orderByPreview === null) return -1;
          return a.orderByPreview - b.orderByPreview;
        });
        const newOrder = frames.filter((b) => b.isPreview && b.id !== undefined);
        setListOrderFrame(newOrder);
        dispatch(preview3Actions.setListCut(newOrder));
      });
    }
  }, [idImagePreview, dispatch]);

  useEffect(() => {
    const handleScroll = throttle(() => {
      setIsHiddenHeaderFooter(true);

      const bottom =
        Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight;
      const top = window.pageYOffset === 0;

      if (bottom || top) {
        setIsHiddenHeaderFooter(false);
      }
    }, 200); // Throttle 200ms

    window.addEventListener("scroll", handleScroll);
    return () => {
      handleScroll.cancel();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleExportClick = (type: "jpg" | "png") => {
    setExportType(type);
    setShowExportModal(true);
  };

  const handleSaveOneCut = useCallback(
    async (item: Cut) => {
      try {
        const resOne = await AIChapterService3.saveOneCut({
          cuts: [
            {
              id: item.id,
              info: item.info,
            },
          ],
        });
        if (resOne) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Save successfully",
              description: "",
              type: "success",
            })
          );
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
      } finally {
        // setLoadingCut(false);
      }
    },
    [dispatch]
  );

  return (
    <DefaultLayout title="Admin List" description="Admin List" showSidebar={false}>
      <div
        className="relative mx-auto w-full min-h-screen h-fit flex flex-col justify-start items-stretch light bg-[#000000]"
        style={{ backgroundColor: bgColor }}
      >
        <div
          className={`fixed top-0 left-0 transition-all duration-300 ease-in-out flex items-center bg-[rgba(47,47,47,1)] h-[69px] w-full text-white justify-center transform ${
            isHiddenHeaderFooter ? "-translate-y-full" : "translate-y-0"
          }`}
          style={{ zIndex: 9 }}
        >
          {data?.aiWebtoonStory?.title}&nbsp;|&nbsp;Chapter {parseInt(data?.chapter || "1")}
        </div>
        <div className="grid h-full mb-20 mt-16 p-0  mx-auto" style={{ backgroundColor: bgColor }}>
          <ul className="flex flex-col gap-[100px] py-5">
            {listOrderFrame.map((item) => (
              <PreviewItem
                key={item.id.toString()}
                item={item}
                bgColor={bgColor}
                onToggleHeaderFooter={() => setIsHiddenHeaderFooter((prev) => !prev)}
                handleSaveOneCut={handleSaveOneCut}
              />
            ))}
          </ul>
        </div>
        <div
          className={`fixed bottom-0 left-0 right-0 transition-all duration-300 ease-in-out flex justify-center items-center gap-[10px] bg-[rgba(47,47,47,1)] h-[44px] lg:h-[66px] w-full transform z-50 ${
            isHiddenHeaderFooter ? "translate-y-full" : "translate-y-0"
          }`}
        >
          <Button
            onClick={() => handleExportClick("jpg")}
            className="btn btn-md btn-primary"
            disabled={isExporting}
          >
            {"JPG Download"}
          </Button>
          <Button
            onClick={() => handleExportClick("png")}
            className="btn btn-md btn-primary"
            disabled={isExporting}
          >
            {"PNG Download"}
          </Button>
        </div>

        {showExportModal && (
          <ModalDownImage
            isOpen={showExportModal}
            onClose={() => setShowExportModal(false)}
            onConfirm={async (selectedOption) => {
              await exportToImage(selectedOption);
            }}
            type={exportType}
            isLoading={isExporting || isDownloading}
          />
        )}
      </div>
    </DefaultLayout>
  );
};

export default PreviewPage;
