import cn from "classnames";
import { useRouter } from "next/router";
import React, { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { comicActions, comicAsyncActions } from "../features/content/comic/comicSlice";
import {
  EWebtoonComicsPaymentFormat,
  EWebtoonEpisodePaymentType,
  EpisodeInfo,
} from "../features/content/comic/comicType";
import Table, { IColumn } from "./commons/Table";
import moment from "moment";
import { Button } from "./bases/Button";
import comicApi from "../features/content/comic/comicApi";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { modalSliceActions } from "../features/modal/modal";
import { PreviewEpisode } from "./modals/PreviewEpisodeModal";
import { formatIntBalance } from "../utils/format";
import { TOKEN_TYPE } from "../classes/Character";

const EpisodeListComponent = () => {
  const router = useRouter();
  const { comicId } = router.query;
  const dispatch = useAppDispatch();
  const { episodes, episodeFilter, firstEpisodeId, episodeTotal, comic } = useAppSelector(
    (state) => state.comic,
  );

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
          take: size,
        }),
      );
    },
    [dispatch, episodeFilter],
  );

  const renderUserPaymentType = (item?: EpisodeInfo) => {
    if (!item) return "";
    if (item.paymentType === EWebtoonEpisodePaymentType.FREE) {
      return "Free";
    } else if (item.paymentType === EWebtoonEpisodePaymentType.RT) {
      return `${Number(item.amount)} EP`;
    } else {
      return `${Number(item.amount)} FLKZ`;
    }
  };

  const renderPaymentFormat = (item?: EpisodeInfo) => {
    if (!item) return "";
    switch (item.webtoonComic.paymentFormat) {
      case EWebtoonComicsPaymentFormat.RS:
        return <div>RS({Number(item.webtoonComic.rs)}%)</div>;
      case EWebtoonComicsPaymentFormat.MG:
        return item.id === firstEpisodeId ? (
          <div>
            MG({Number(item.webtoonComic.mg)}
            {item.webtoonComic.paymentType === TOKEN_TYPE.EP ? "EP" : "FLKZ"})
          </div>
        ) : (
          <div>-</div>
        );
      case EWebtoonComicsPaymentFormat.RS_MG:
        return item.id === firstEpisodeId ? (
          <div>
            <div>RS({Number(item.webtoonComic.rs)}%)</div>
            <div>
              MG({Number(item.webtoonComic.mg)}
              {item.webtoonComic.paymentType === TOKEN_TYPE.EP ? "EP" : "FLKZ"})
            </div>
          </div>
        ) : (
          <div>RS({Number(item.webtoonComic.rs)}%)</div>
        );
      default:
        return "None";
    }
  };

  const handleChangeEpisodeStatus = useCallback(
    async (id: number) => {
      try {
        const res = await comicApi.changeStatusEpisode(id);
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Change Status Episode Successfully!",
              type: "success",
            }),
          );
          dispatch(
            comicAsyncActions.getEpisodes({
              webtoonComicsId: Number(comicId),
              ...episodeFilter,
            }),
          );
        }
      } catch (err) {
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
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Would you like to change the Status?",
          onActionHandler: () => handleChangeEpisodeStatus(id),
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

  const handleNavigateToUploadEpisode = useCallback(() => {
    router.push(`/contents/comics-management/${comicId}/episode-list/upload`);
  }, [comicId, router]);

  const handleNavigateToEditEpisode = useCallback(
    (episodeId: number) => {
      router.push(`/contents/comics-management/${comicId}/episode-list/${episodeId}`);
    },
    [comicId, router],
  );

  useEffect(() => {
    dispatch(
      comicAsyncActions.getEpisodes({
        webtoonComicsId: Number(comicId),
        ...episodeFilter,
      }),
    );

    return () => {
      dispatch(comicActions.clearEpisodes());
    };
  }, [comicId, dispatch, episodeFilter]);

  useEffect(() => {
    if (comicId) {
      dispatch(comicAsyncActions.getComicDetail(Number(comicId)));
    }
  }, [comicId, dispatch]);

  const columns: Array<IColumn<EpisodeInfo>> = [
    {
      title: "Episode",
      width: "150px",
      render: (_, item) => (
        <>{item?.episodeNumber ? Number(item?.episodeNumber) : item?.episodeString}</>
      ),
    },
    {
      title: "Image",
      width: "100px",
      render: (_, item) => (
        <div
          className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${item?.avatar})` }}
        ></div>
      ),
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
      render: (_, item) => <>{renderUserPaymentType(item)}</>,
    },
    {
      title: "Non-User Viewing",
      width: "200px",
      render: (_, item) => <>{item?.isNonUserViewing ? "◯" : "-"}</>,
    },
    {
      title: "Views",
      render: (_, item) => <>{item?.views}</>,
    },
    {
      title: "Purchases",
      render: (_, item) => <>{item?.purchases}</>,
    },
    {
      title: "Revenue",
      width: "150px",
      render: (_, item) => (
        <>
          <div>{formatIntBalance(item?.revenueGT || 0)} FLKZ</div>
          <div>{formatIntBalance(item?.revenueRT || 0)} EP</div>
        </>
      ),
    },
    {
      title: "Author Payment Format",
      width: "200px",
      render: (_, item) => <>{renderPaymentFormat(item)}</>,
    },
    {
      title: "Author Earning",
      width: "150px",
      render: (_, item) => (
        <>
          <div>{formatIntBalance(item?.authorGT || 0)} FLKZ</div>
          <div>{formatIntBalance(item?.authorRT || 0)} EP</div>
        </>
      ),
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
              episodeImages: item?.images as string[],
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
          className={cn("btn btn-md w-full", item?.status ? "btn-green-primary" : "btn-primary")}
          onClick={() => handleOpenConfirmChangeStatusEpisodeModal(item?.id as number)}
        >
          {item?.status ? "Show" : "Hide"}
        </Button>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-none grid-rows-[80px_40px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements {">"} Episode List
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex justify-between items-end">
          {comic?.title && (
            <div>
              {comic?.title} / Total {episodeTotal} Episode{episodeTotal > 1 && "s"}
            </div>
          )}
          <Button className="btn btn-md btn-green-primary" onClick={handleNavigateToUploadEpisode}>
            Upload Episode
          </Button>
        </div>
        <div>
          <Table
            columns={columns}
            data={episodes}
            filter={{
              page: episodeFilter.page,
              size: episodeFilter.take,
              total: episodeTotal,
            }}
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
