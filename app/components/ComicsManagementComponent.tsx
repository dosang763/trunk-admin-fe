import cn from "classnames";
import React, { useCallback, useEffect, useMemo } from "react";
import SelectBox from "./bases/SelectBox";
import { Input } from "./bases/Input";
import { Button } from "./bases/Button";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  ComicFilter,
  EWebtoonComicsClassificationFilter,
  EWebtoonComicsDayFilter,
  EWebtoonComicsPaymentFormatFilter,
  EWebtoonComicsStatusFilter,
  EWebtoonLandingSiteFilter,
  comicActions,
  getComics,
} from "../features/content/comic/comicSlice";
import {
  ComicItem,
  ComicParams,
  EWebtoonComicsPaymentFormat,
} from "../features/content/comic/comicType";
import { capitalizeFirstLetter, removeEmptyElementFromObj } from "../utils/utils";
import Table, { IColumn } from "./commons/Table";
import moment from "moment";
import { formatIntBalance, shortenString } from "../utils/format";
import { useRouter } from "next/router";
import { getGenres } from "../features/content/genre/genreSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import comicApi from "../features/content/comic/comicApi";
import { modalSliceActions } from "../features/modal/modal";
import { TOKEN_TYPE } from "../classes/Character";
import { EEventPartnerSite } from "../features/event/eventListSlice";

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

const landingSiteOptions = [
  { label: "Landing Site", value: EWebtoonLandingSiteFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonLandingSiteFilter.TOOTHREE),
    value: EWebtoonLandingSiteFilter.TOOTHREE,
  },
  {
    label: capitalizeFirstLetter(EWebtoonLandingSiteFilter.TOOMICS),
    value: EWebtoonLandingSiteFilter.TOOMICS,
  },
];

const statusOptions = [
  { label: "Status", value: EWebtoonComicsStatusFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonComicsStatusFilter.SHOW),
    value: EWebtoonComicsStatusFilter.SHOW,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsStatusFilter.HIDDEN),
    value: EWebtoonComicsStatusFilter.HIDDEN,
  },
];

const classificationOptions = [
  { label: "Classification", value: EWebtoonComicsClassificationFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.DAILY),
    value: EWebtoonComicsClassificationFilter.DAILY,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.NEW),
    value: EWebtoonComicsClassificationFilter.NEW,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.POPULAR),
    value: EWebtoonComicsClassificationFilter.POPULAR,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.COMPLETED),
    value: EWebtoonComicsClassificationFilter.COMPLETED,
  },
];
const dayOptions = [
  { label: "Day", value: EWebtoonComicsDayFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.MON),
    value: EWebtoonComicsDayFilter.MON,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.TUE),
    value: EWebtoonComicsDayFilter.TUE,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.WED),
    value: EWebtoonComicsDayFilter.WED,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.THU),
    value: EWebtoonComicsDayFilter.THU,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.FRI),
    value: EWebtoonComicsDayFilter.FRI,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.SAT),
    value: EWebtoonComicsDayFilter.SAT,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.SUN),
    value: EWebtoonComicsDayFilter.SUN,
  },
];
export const paymentFormatOptions = [
  { label: "Author Payment Format", value: EWebtoonComicsPaymentFormatFilter.ALL },
  { label: "None", value: EWebtoonComicsPaymentFormatFilter.NONE },
  { label: "RS", value: EWebtoonComicsPaymentFormatFilter.RS },
  { label: "MG", value: EWebtoonComicsPaymentFormatFilter.MG },
  { label: "MG+RS", value: EWebtoonComicsPaymentFormatFilter.RS_MG },
];
const dateOptions = [
  { label: "Registerd Date", value: "registered_date" },
  { label: "Release Date", value: "release_date" },
];
const searchOptions = [
  { label: "Author", value: "author" },
  { label: "Title", value: "title" },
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
        }),
      );
    },
    [dispatch, searchFilter],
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
          }),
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
          }),
        );
    },
    [dispatch, searchFilter],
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
        }),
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
        }),
      );
      const transformFilter = transformSearchFilter();
      dispatch(
        getComics({
          ...transformFilter,
          page,
        }),
      );
    },
    [dispatch, searchFilter, transformSearchFilter],
  );

  const handleChangeSize = useCallback(
    (size: number) => {
      dispatch(
        comicActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          take: size,
        }),
      );
      const transformFilter = transformSearchFilter();
      if (searchFilter.status === undefined) {
        dispatch(
          getComics({
            ...transformFilter,
            take: size,
          }),
        );
      } else {
        dispatch(
          getComics({
            ...transformFilter,
            take: size,
          }),
        );
      }
    },
    [dispatch, searchFilter, transformSearchFilter],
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
            }),
          );
          dispatch(getComics(transformFilter));
        }
      } catch (err) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Change Status Comic Failed",
            type: "danger",
          }),
        );
      }
    },
    [dispatch, transformSearchFilter],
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
        }),
      );
    },
    [dispatch, handleChangeComicStatus],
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
                }),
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
                "/contents/author-management",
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
    [router],
  );

  const handleNavigateToEpisodeList = useCallback(
    (id: number) => {
      router.push(`/contents/comics-management/${id}/episode-list`);
    },
    [router],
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
        }),
      );

      transformFilter.searchBy = "author";
      transformFilter.search = router.query.author as string;
      transformFilter.isSearchAbsolute = true;
    }

    dispatch(getComics(transformFilter));
  }, [router.query.author]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex gap-8 justify-between">
          <div className="flex w-2/3 flex-col justify-between">
            <div className="flex items-center gap-4">
              <div className="text-sm w-1/12">Filter</div>
              <div className="flex gap-2">
                <SelectBox
                  defaultValue={searchFilter.landingSite}
                  options={landingSiteOptions}
                  onChange={(value) => handleChangeFilters(value, "landingSite")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Landing Site"
                />
                <SelectBox
                  defaultValue={searchFilter.status}
                  options={statusOptions}
                  onChange={(value) => handleChangeFilters(value, "status")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Status"
                />
                <SelectBox
                  defaultValue={searchFilter.webtoonGenresId}
                  options={genreOptions}
                  onChange={(value) => handleChangeFilters(value, "webtoonGenresId")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Genre"
                />
                <SelectBox
                  defaultValue={searchFilter.classification}
                  options={classificationOptions}
                  onChange={(value) => handleChangeFilters(value, "classification")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Classification"
                />
                <SelectBox
                  defaultValue={searchFilter.day}
                  options={dayOptions}
                  onChange={(value) => handleChangeFilters(value, "day")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Day"
                />
                <SelectBox
                  defaultValue={searchFilter.paymentFormat}
                  options={paymentFormatOptions}
                  onChange={(value) => handleChangeFilters(value, "paymentFormat")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Author Payment Format"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="text-sm w-1/12">Date</div>
              <div className="flex gap-2">
                <SelectBox
                  defaultValue={searchFilter.searchByDate}
                  options={dateOptions}
                  onChange={(value) => handleChangeFilters(value, "searchByDate")}
                  customClassName="text-[14px] w-[200px]"
                  placeholder="Date"
                />
                <Input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[200px]"
                  value={searchFilter.fromTime}
                  min={fromDatePicker.minDate}
                  max={fromDatePicker.maxDate}
                  onChange={(e) => handleChangeFilters(e.target.value, "fromTime")}
                  onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
                />
                <Input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[200px]"
                  value={searchFilter.toTime}
                  min={toDatePicker.minDate}
                  max={toDatePicker.maxDate}
                  onChange={(e) => handleChangeFilters(e.target.value, "toTime")}
                  onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="text-sm w-1/12">Search</div>
              <div className="flex gap-2">
                <SelectBox
                  defaultValue={searchFilter.searchBy}
                  options={searchOptions}
                  onChange={(value) => handleChangeFilters(value, "searchBy")}
                  customClassName="text-[14px] !min-w-[200px]"
                />
                <Input
                  className="input-sm input-border input-date text-[14px] min-w-[200px]"
                  value={searchFilter.search}
                  onChange={(e) => handleChangeFilters(e.target.value, "search")}
                />
                <Button className="btn btn-primary btn-md" onClick={handleSearch}>
                  Search
                </Button>
              </div>
            </div>
          </div>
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
