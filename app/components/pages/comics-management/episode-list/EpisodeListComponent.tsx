import cn from "classnames";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import { comicActions, comicAsyncActions } from "../../../../features/content/comic/comicSlice";
import { EpisodeInfo } from "../../../../features/content/comic/comicType";
import Table, { IColumn } from "../../../commons/Table";
import moment from "moment";
import { Button } from "../../../bases/Button";
import comicApi from "../../../../features/content/comic/comicApi";
import { toastMessageActions } from "../../../../features/toastMessage/toastMessageSlice";
import { modalSliceActions } from "../../../../features/modal/modal";
import { PreviewEpisode } from "../../../modals/PreviewEpisodeModal";
import { STATUS } from "@/app/utils/enum";
import { naturalSort } from "@/app/utils/utils";
import { convertImageUrl } from "@/app/utils/image";
// import { formatIntBalance } from "../../../../utils/format";

const EpisodeListComponent = () => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const { episodes, episodeFilter, episodeTotal, comic } = useAppSelector((state) => state.comic);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        comicActions.setEpisodeFilter({
          ...episodeFilter,
          page,
        }),
      );
    },
    [dispatch, episodeFilter],
  );
  const handleChangeSize = useCallback(
    (size: number) => {
      dispatch(
        comicActions.setEpisodeFilter({
          ...episodeFilter,
          limit: size,
        }),
      );
    },
    [dispatch, episodeFilter],
  );
  // const renderUserPaymentType = (item?: EpisodeInfo) => {
  //   if (!item) return "";
  //   if (item.paymentType === EWebtoonEpisodePaymentType.FREE) {
  //     return "Free";
  //   } else if (item.paymentType === EWebtoonEpisodePaymentType.RT) {
  //     return `${Number(item.amount)} EP`;
  //   } else {
  //     return `${Number(item.amount)} FLKZ`;
  //   }
  // };
  const handleChangeEpisodeStatus = useCallback(
    async (id: number, status: STATUS) => {
      try {
        const res = await comicApi.updateEpisode({ id, body: { status } });
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Change Status Episode Successfully!",
              type: "success",
            }),
          );
          dispatch(
            comicAsyncActions.getEpisodes({
              id: Number(comicId),
              ...episodeFilter,
            }),
          );
        }
      } catch {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Change Status Episode Failed",
            type: "danger",
          }),
        );
      }
    },
    [comicId, dispatch, episodeFilter],
  );
  const handleOpenConfirmChangeStatusEpisodeModal = useCallback(
    (id: number, status: STATUS) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Would you like to change the Status?",
          onActionHandler: () => handleChangeEpisodeStatus(id, status),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, handleChangeEpisodeStatus],
  );
  const handleOpenPreviewEpisodeModal = useCallback(
    (preview: PreviewEpisode) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-episode",
          propsState: preview,
        }),
      );
    },
    [dispatch],
  );

  const handleNavigateToUploadEpisode = useCallback(
    (title: string) => {
      router.push(
        `/contents/comics-management/${comicId}/episode-list/upload${
          title ? `?title=${title}` : ""
        }`,
      );
    },
    [comicId, router],
  );

  const handleNavigateToEditEpisode = useCallback(
    (episodeId: number) => {
      router.push(`/contents/comics-management/${comicId}/episode-list/${episodeId}`);
    },
    [comicId, router],
  );
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (comicId) {
      setIsLoading(true);
      dispatch(
        comicAsyncActions.getEpisodes({
          id: Number(comicId),
          ...episodeFilter,
        }),
      )
        .unwrap()
        .finally(() => {
          setIsLoading(false);
        });
    }

    return () => {
      dispatch(comicActions.clearEpisodes());
    };
  }, [comicId, dispatch, episodeFilter]);

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
    }
  }, [comicId, dispatch]);

  const getAdultImage = (item: EpisodeInfo) => {
    if (comic?.adultImageType === "17.5+") {
      return item.thumbnailSeventeen || item.thumbnail;
    }

    return item.thumbnail || item.thumbnailSeventeen;
  };

  const columns: Array<IColumn<EpisodeInfo>> = [
    {
      title: "Episode",
      width: "150px",
      render: (_, item) => (
        <>{!item?.enableEpisodeString ? Number(item?.episodeNumber) : item?.episodeString}</>
      ),
    },
    {
      title: "Image",
      width: "100px",
      render: (_, item) => {
        if (!item) return "";
        const adultThumbnail = getAdultImage(item);
        const images = item?.content?.isAdult
          ? [item?.thumbnailNonAdult, adultThumbnail]
          : [item?.thumbnailNonAdult || adultThumbnail || ""];

        return (
          <div className="flex gap-2 justify-start">
            {images.filter(Boolean).map((img, idx) => (
              <div
                key={idx}
                className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: `url(${convertImageUrl(img)})`,
                }}
              ></div>
            ))}
          </div>
        );
      },
    },
    {
      title: "Episode Title",
      dataIndex: "title",
      width: "200px",
      render: (_, item) => <>{item?.title}</>,
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      width: "200px",
      render: (_, item) => <>{moment(item?.createdAt).format("YYYY.MM.DD HH:mm")}</>,
    },
    {
      title: "Release Date",
      dataIndex: "expectedReleaseDate",
      width: "200px",
      render: (_, item) => <>{moment(item?.expectedReleaseDate).format("YYYY.MM.DD HH:mm")}</>,
    },
    {
      title: "User Payment Type",
      width: "200px",
      render: (_, item) => <div className="capitalize">{item?.paymentType}</div>,
    },
    {
      title: "Non-User Viewing",
      width: "200px",
      render: (_, item) => <>{item?.noneUserViewing ? "◯" : "-"}</>,
    },
    {
      title: "Views",
      render: (_, item) => <>{item?.viewCount}</>,
    },
    // {
    //   title: "Purchases",
    //   render: (_, item) => <>-</>,
    // },
    {
      title: "Author Payment Format",
      width: "200px",
      render: (_, item) => <>-</>,
    },
    {
      title: "Edit",
      width: "100px",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() => handleNavigateToEditEpisode(item?.id as number)}
        >
          Edit
        </Button>
      ),
    },
    {
      title: "Preview",
      width: "100px",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() =>
            handleOpenPreviewEpisodeModal({
              episodeTitle: item?.title as string,
              episodeNumber: item?.episodeNumber
                ? String(Number(item.episodeNumber))
                : (item?.episodeString as string),
              episodeImages: naturalSort(
                [...(item?.images || [])]?.map((image) => image.path) as string[],
              ),
            })
          }
        >
          Preview
        </Button>
      ),
    },
    {
      title: "Status",
      width: "100px",
      render: (_, item) => (
        <Button
          className={cn(
            "btn btn-md w-full",
            item?.status === STATUS.ACTIVE ? "btn-green-primary" : "btn-primary",
          )}
          onClick={() =>
            handleOpenConfirmChangeStatusEpisodeModal(
              item?.id as number,
              item?.status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE,
            )
          }
        >
          {item?.status === STATUS.ACTIVE ? "Show" : "Hide"}
        </Button>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-none grid-rows-[80px_40px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center">
        Admin {">"} Contents {">"} Comics Managements {">"} Episode List
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex justify-between items-end">
          {comic?.title && (
            <div>
              {comic?.title} / Total {episodeTotal} Episode{episodeTotal > 1 && "s"}
            </div>
          )}
          <Button
            className="btn btn-md btn-green-primary ml-auto"
            onClick={() =>
              handleNavigateToUploadEpisode(comic?.firstEpisode?.title || comic?.title || "")
            }
          >
            Upload Episode
          </Button>
        </div>
        <div>
          <Table
            columns={columns}
            data={episodes}
            filter={{
              page: episodeFilter.page,
              size: episodeFilter.limit,
              total: episodeTotal,
            }}
            loading={isLoading}
            isRevertIndexNumber
            handleChangePage={handleChangePage}
            handleChangeItemPerPage={handleChangeSize}
            customClassForWrapper="overflow-x-auto"
            isDisplayHeaderCenter
            customDisplayData="text-center"
          />
        </div>
      </div>
    </div>
  );
};

export default EpisodeListComponent;
