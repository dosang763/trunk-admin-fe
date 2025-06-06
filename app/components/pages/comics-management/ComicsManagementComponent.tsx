import cn from "classnames";
import React, { useCallback, useEffect, useMemo } from "react";
import { Button } from "../../bases/Button";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import {
  ComicFilter,
  EWebtoonComicsClassificationFilter,
  EWebtoonComicsDayFilter,
  EWebtoonComicsPaymentFormatFilter,
  EWebtoonComicsStatusFilter,
  EWebtoonLandingSiteFilter,
  comicActions,
  getComics,
} from "../../../features/content/comic/comicSlice";
import {
  ComicItem,
  ComicParams,
  EWebtoonComicsPaymentFormat,
} from "../../../features/content/comic/comicType";
import { capitalizeFirstLetter, removeEmptyElementFromObj } from "../../../utils/utils";
import Table, { IColumn } from "../../commons/Table";
import moment from "moment";
import { formatIntBalance, shortenString } from "../../../utils/format";
import { useRouter } from "next/router";
import { getGenres } from "../../../features/content/genre/genreSlice";
import { toastMessageActions } from "../../../features/toastMessage/toastMessageSlice";
import comicApi from "../../../features/content/comic/comicApi";
import { modalSliceActions } from "../../../features/modal/modal";
import { TOKEN_TYPE } from "../../../classes/Character";
import { EEventPartnerSite } from "../../../features/event/eventListSlice";
import SearchFilter from "./SearchFilter";
import { TDatePicker } from "./type";

export const paymentFormatOptions = [
  { label: "Author Payment Format", value: EWebtoonComicsPaymentFormatFilter.ALL },
  { label: "None", value: EWebtoonComicsPaymentFormatFilter.NONE },
  { label: "RS", value: EWebtoonComicsPaymentFormatFilter.RS },
  { label: "MG", value: EWebtoonComicsPaymentFormatFilter.MG },
  { label: "MG+RS", value: EWebtoonComicsPaymentFormatFilter.RS_MG },
];

const ComicsManagementComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { searchFilter, comics, comicTotal } = useAppSelector((state) => state.comic);
  const { genres } = useAppSelector((state) => state.genre);

  const genreOptions = useMemo(() => {
    return [
      { label: "Genre", value: 0 },
      ...genres.map((genre) => ({
        label: genre.title,
        value: genre.id,
      })),
    ];
  }, [genres]);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: searchFilter.toTime ? moment(searchFilter.toTime).valueOf() : moment().valueOf(),
      maxDate: searchFilter.toTime
        ? moment(searchFilter.toTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [searchFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(searchFilter.fromTime).valueOf(),
      minDate: moment(searchFilter.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [searchFilter]);

  const handleChangeFilters = useCallback(
    (value: string | number, key: keyof ComicFilter) => {
      dispatch(
        comicActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          [key]: value,
        })
      );
    },
    [dispatch, searchFilter]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof ComicFilter) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          comicActions.setSearchFilter({
            ...searchFilter,
            isSearchAbsolute: false,
            [keyToChange]: datePicked,
          })
        );
      }
      if (
        (keyToChange === "fromTime" &&
          (!searchFilter.toTime ||
            moment(datePicked).valueOf() > moment(searchFilter.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(searchFilter.fromTime).valueOf())
      )
        dispatch(
          comicActions.setSearchFilter({
            ...searchFilter,
            isSearchAbsolute: false,
            fromTime: String(datePicked),
            toTime: String(datePicked),
          })
        );
    },
    [dispatch, searchFilter]
  );

  const transformSearchFilter = useCallback(() => {
    const transformFilter: ComicParams = {
      ...searchFilter,
    };
    const removeEmtptyObject = removeEmptyElementFromObj(transformFilter);
    return removeEmtptyObject;
  }, [searchFilter]);

  const handleSearch = useCallback(() => {
    handleChangePage(1);
    const transformFilter = transformSearchFilter();
    if (searchFilter.status === undefined) {
      dispatch(getComics(transformFilter));
    } else {
      dispatch(
        getComics({
          ...transformFilter,
        })
      );
    }
  }, [dispatch, searchFilter.status, transformSearchFilter]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        comicActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          page,
        })
      );
      const transformFilter = transformSearchFilter();
      dispatch(
        getComics({
          ...transformFilter,
          page,
        })
      );
    },
    [dispatch, searchFilter, transformSearchFilter]
  );

  const handleChangeSize = useCallback(
    (size: number) => {
      dispatch(
        comicActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          take: size,
        })
      );
      const transformFilter = transformSearchFilter();
      if (searchFilter.status === undefined) {
        dispatch(
          getComics({
            ...transformFilter,
            take: size,
          })
        );
      } else {
        dispatch(
          getComics({
            ...transformFilter,
            take: size,
          })
        );
      }
    },
    [dispatch, searchFilter, transformSearchFilter]
  );

  const renderPaymentFormat = (item?: ComicItem) => {
    if (!item) return "";
    switch (item.paymentFormat) {
      case EWebtoonComicsPaymentFormat.RS:
        return <div>RS({Number(item.rs)}%)</div>;
      case EWebtoonComicsPaymentFormat.MG:
        return (
          <div>
            MG({Number(item.mg)} {item.paymentType === TOKEN_TYPE.FLKZ ? "FLKZ" : "EP"})
          </div>
        );
      case EWebtoonComicsPaymentFormat.RS_MG:
        return (
          <div>
            <div>
              MG({Number(item.mg)} {item.paymentType === TOKEN_TYPE.FLKZ ? "FLKZ" : "EP"})
            </div>
            <div>RS({Number(item.rs)}%)</div>
          </div>
        );
      case EWebtoonComicsPaymentFormat.NONE:
        return "None";
      default:
        return "-";
    }
  };

  const handleChangeComicStatus = useCallback(
    async (id: number) => {
      try {
        const transformFilter = transformSearchFilter();
        const res = await comicApi.changeStatusComic(id);
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Change Status Comic Successfully!",
              type: "success",
            })
          );
          dispatch(getComics(transformFilter));
        }
      } catch {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Change Status Comic Failed",
            type: "danger",
          })
        );
      }
    },
    [dispatch, transformSearchFilter]
  );

  const handleOpenConfirmChangeStatusComicModal = useCallback(
    (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Would you like to change the Status?",
          onActionHandler: () => handleChangeComicStatus(id),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "font-bold text-[#171717]",
        })
      );
    },
    [dispatch, handleChangeComicStatus]
  );

  const columns: Array<IColumn<ComicItem>> = [
    {
      title: "Landing Site",
      dataIndex: "landingSite",
      width: "150px",
      render: (_, item) => (
        <div className="line-clamp-2 text-ellipsis">
          {capitalizeFirstLetter(item?.landingSite || "")}
        </div>
      ),
    },
    {
      title: "Image",
      render: (_, item) => (
        <div
          className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat cursor-pointer"
          style={{ backgroundImage: `url(${item?.imagePc})` }}
          onClick={() => {
            if (item?.imagePc)
              dispatch(
                modalSliceActions.addToQueue({
                  type: "popup/preview-image-modal",
                  propsState: item.imagePc,
                })
              );
          }}
        ></div>
      ),
    },
    {
      title: "Title",
      dataIndex: "title",
      width: "150px",
      render: (_, item) => (
        <div className="line-clamp-2 text-ellipsis">{shortenString(item?.title || "", 40)}</div>
      ),
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      width: "160px",
      render: (_, item) => <>{moment(item?.createdAt).format("YYYY.MM.DD HH:mm")}</>,
    },
    {
      title: "Release Date",
      dataIndex: "expectedReleaseDate",
      width: "160px",
      render: (_, item) => (
        <>
          {item?.expectedReleaseDate
            ? moment(item?.expectedReleaseDate).format("YYYY.MM.DD HH:mm")
            : "-"}
        </>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      width: "180px",
      render: (_, item) => (
        <div className="line-clamp-2 text-ellipsis">{item?.description || "-"}</div>
      ),
    },
    {
      title: "Author",
      width: "150px",
      render: (_, item) => (
        <div
          className={`${item?.webtoonAuthor && "cursor-pointer"}`}
          onClick={() => {
            if (item?.webtoonAuthor) {
              router.push(
                {
                  pathname: "/contents/author-management",
                  query: {
                    author: item?.webtoonAuthor?.name,
                  },
                },
                "/contents/author-management"
              );
            }
          }}
        >
          {item?.webtoonAuthor?.name || item?.authorName}
        </div>
      ),
    },
    {
      title: "Genre",
      width: "150px",
      render: (_, item) => <>{item?.webtoonGenre.title}</>,
    },
    {
      title: "Classification",
      width: "150px",
      render: (_, item) => (
        <div className="capitalize">{item?.classification.toString().replaceAll(",", ", ")}</div>
      ),
    },
    {
      title: "Day",
      dataIndex: "day",
      width: "100px",
      render: (_, item) => (
        <div className="capitalize">{item?.day.toString().replaceAll(",", ", ")}</div>
      ),
    },
    {
      title: "Episode",
      render: (_, item) => <>{item?.dataStatistic.count}</>,
    },
    {
      title: "Views",
      render: (_, item) => <>{Number(item?.views) + Number(item?.dataStatistic.views || 0)}</>,
    },
    {
      title: "Purchases",
      render: (_, item) => <>{item?.dataStatistic.purchases || 0}</>,
    },
    {
      title: "Revenue",
      width: "150px",
      render: (_, item) => (
        <div>
          <div>{formatIntBalance(item?.dataStatistic?.revenueGT || 0)} FLKZ</div>
          <div>{formatIntBalance(item?.dataStatistic?.revenueRT || 0)} EP</div>
        </div>
      ),
    },
    {
      title: "Author Payment Format",
      dataIndex: "paymentFormat",
      width: "150px",
      render: (_, item) => <>{renderPaymentFormat(item)}</>,
    },
    {
      title: "Author Earnings",
      width: "150px",
      render: (_, item) => (
        <div>
          <div>{formatIntBalance(item?.dataStatistic?.authorGT || 0)} FLKZ</div>
          <div>{formatIntBalance(item?.dataStatistic?.authorRT || 0)} EP</div>
        </div>
      ),
    },
    {
      title: "Episode List",
      width: "100px",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() => handleNavigateToEpisodeList(item?.id as number)}
          disabled={item?.landingSite === EEventPartnerSite.TOOMICS}
        >
          Episode List
        </Button>
      ),
    },
    {
      title: "Edit",
      width: "100px",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() => handleNavigateToEditComics(item?.id as number)}
        >
          Edit
        </Button>
      ),
    },
    {
      title: "Status",
      width: "100px",
      render: (_, item) => (
        <Button
          className={cn("btn btn-md w-full", item?.status ? "btn-green-primary" : "btn-primary")}
          onClick={() => handleOpenConfirmChangeStatusComicModal(item?.id as number)}
        >
          {item?.status ? "Show" : "Hide"}
        </Button>
      ),
    },
  ];

  const handleNavigateToGenreManagement = useCallback(() => {
    router.push("/contents/genre-management");
  }, [router]);

  const handleDisplayManagement = useCallback(() => {
    router.push("/contents/display-management");
  }, [router]);

  const handleNavigateToAuthorRegistration = useCallback(() => {
    router.push("/contents/author-management/registration");
  }, [router]);

  const handleNavigateToUploadComics = useCallback(() => {
    router.push("/contents/comics-management/upload");
  }, [router]);

  const handleNavigateToEditComics = useCallback(
    (id: number) => {
      router.push(`/contents/comics-management/${id}`);
    },
    [router]
  );

  const handleNavigateToEpisodeList = useCallback(
    (id: number) => {
      router.push(`/contents/comics-management/${id}/episode-list`);
    },
    [router]
  );

  useEffect(() => {
    dispatch(getGenres());
  }, [dispatch]);

  // useEffect(() => {
  //     return () => {
  //         dispatch(comicActions.resetState());
  //     };
  // }, []);

  useEffect(() => {
    const transformFilter = transformSearchFilter();

    if (router.query.author) {
      dispatch(
        comicActions.setSearchFilter({
          ...searchFilter,
          searchBy: "author",
          search: router.query.author as string,
          isSearchAbsolute: true,
        })
      );

      transformFilter.searchBy = "author";
      transformFilter.search = router.query.author as string;
      transformFilter.isSearchAbsolute = true;
    }

    dispatch(getComics(transformFilter));
  }, [router.query.author]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex gap-8 justify-between">
          <SearchFilter filter={searchFilter} onChangeFilters={handleChangeFilters} />
          <div className="flex gap-4 self-end">
            <Button
              className="btn btn-green-primary btn-md"
              onClick={handleNavigateToAuthorRegistration}
            >
              + Add new Authors
            </Button>
            <Button className="btn btn-green-primary btn-md" onClick={handleDisplayManagement}>
              Display Management
            </Button>
            <Button
              className="btn btn-green-primary btn-md"
              onClick={handleNavigateToGenreManagement}
            >
              Genre Management
            </Button>
            <Button className="btn btn-green-primary btn-md" onClick={handleNavigateToUploadComics}>
              Upload Comics
            </Button>
          </div>
        </div>
        <div className="border-t mt-5">
          <Table
            displayTotal
            columns={columns}
            data={comics}
            filter={{
              page: searchFilter.page,
              size: searchFilter.take,
              total: comicTotal,
            }}
            handleChangePage={handleChangePage}
            handleChangeItemPerPage={handleChangeSize}
            customClassForWrapper="overflow-x-auto"
            isDisplayHeaderCenter={true}
            customDisplayData="text-center"
            isRevertIndexNumber={true}
          />
        </div>
      </div>
    </div>
  );
};

export default ComicsManagementComponent;
