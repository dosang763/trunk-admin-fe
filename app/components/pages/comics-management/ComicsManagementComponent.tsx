import { getNameByCodeLanguage } from "@/app/constants/constant";
import { menuManagementAsyncActions } from "@/app/features/admin/menuManagementSlice";
import { accessOnOffSettingAsyncActions } from "@/app/features/configuration/accessOnOffSettingSlice";
import comicApi from "@/app/features/content/comic/comicApi";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { ADULT_STATUS, STATUS } from "@/app/utils/enum";
import cn from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  ComicFilter,
  EWebtoonComicsPaymentFormatFilter,
  comicActions,
  comicAsyncActions,
  getComics,
  initialStateComic,
} from "../../../features/content/comic/comicSlice";
import { ComicItem, ComicParams } from "../../../features/content/comic/comicType";
import { getGenres } from "../../../features/content/genre/genreSlice";
import { modalSliceActions } from "../../../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import { shortenString } from "../../../utils/format";
import { removeEmptyElementFromObj } from "../../../utils/utils";
import { Button } from "../../bases/Button";
import Table, { IColumn } from "../../commons/Table";
import SearchFilter from "./SearchFilter";
import { convertImageUrl } from "@/app/utils/image";

export const paymentFormatOptions = [
  { label: "Author Payment Format", value: EWebtoonComicsPaymentFormatFilter.ALL },
  { label: "None", value: EWebtoonComicsPaymentFormatFilter.NONE },
  { label: "RS", value: EWebtoonComicsPaymentFormatFilter.RS },
  { label: "MG", value: EWebtoonComicsPaymentFormatFilter.MG },
  { label: "MG+RS", value: EWebtoonComicsPaymentFormatFilter.RS_MG },
];

const ComicsManagementComponent = () => {
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { searchFilter, comics, comicTotal, classifications } = useAppSelector(
    (state) => state.comic,
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    dispatch(menuManagementAsyncActions.fetLanguagesSupport());
    dispatch(accessOnOffSettingAsyncActions.fetchAdminSettingContentDate());
  }, [dispatch]);

  const handleChangeFilters = useCallback(
    (value: string | number, key: keyof ComicFilter) => {
      const updatedFilter = {
        ...searchFilter,
        isSearchAbsolute: false,
        [key]: value,
      };

      if (key === "isAdult" && value === ADULT_STATUS.FALSE) {
        updatedFilter.adultImageType = "";
      }

      dispatch(comicActions.setSearchFilter(updatedFilter));
    },
    [dispatch, searchFilter],
  );
  const transformSearchFilter = useCallback(() => {
    const transformFilter: ComicParams = {
      title: searchFilter.searchBy === "title" ? searchFilter.search : undefined,
      author: searchFilter.searchBy === "author" ? searchFilter.search : undefined,
      dateFieldStart: searchFilter.fromTime,
      dateFieldEnd: searchFilter.toTime,
      dateFieldFilter: searchFilter.searchByDate,
      limit: searchFilter.limit,
      page: searchFilter.page,
      classification: searchFilter.classification,
      status: searchFilter.status,
      genre: searchFilter.genre,
      language: searchFilter.language,
      authorPaymentFormat: searchFilter.authorPaymentFormat,
      dateId: searchFilter.dateId,
      adultImageType: searchFilter.adultImageType,
    };
    const removeEmtptyObject = removeEmptyElementFromObj(transformFilter);
    return {
      ...removeEmtptyObject,
      isAdult:
        searchFilter.isAdult === ADULT_STATUS.TRUE
          ? true
          : searchFilter.isAdult === ADULT_STATUS.FALSE
            ? false
            : undefined,
    };
  }, [searchFilter]);

  const handleSearch = useCallback(() => {
    const transformFilter = transformSearchFilter();
    dispatch(comicAsyncActions.getComics({ ...transformFilter, page: 1 }));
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
      localStorage.setItem("comicsManagementPageSize", size.toString());
      dispatch(
        comicActions.setSearchFilter({
          ...searchFilter,
          isSearchAbsolute: false,
          limit: size,
        }),
      );
      const transformFilter = transformSearchFilter();
      dispatch(getComics({ ...transformFilter, limit: size }));
    },
    [dispatch, searchFilter, transformSearchFilter],
  );

  const fetchList = useCallback(() => {
    setIsLoading(true);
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

    dispatch(getComics(transformFilter))
      .unwrap()
      .finally(() => {
        setIsLoading(false);
      });
  }, [transformSearchFilter, router.query.author]);

  const handleChangeComicStatus = useCallback(
    async (id: number, status: STATUS, item: ComicItem) => {
      try {
        const body: any = {
          ...item,
          status,
        };

        const res = await comicApi.updateComic({ id, body });
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Change Status Comic Successfully!",
              type: "success",
            }),
          );
          fetchList();
        }
      } catch {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Change Status Comic Failed",
            type: "danger",
          }),
        );
      }
    },
    [dispatch, fetchList],
  );
  const handleOpenConfirmChangeStatusComicModal = useCallback(
    (id: number, status: STATUS, item: ComicItem) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Would you like to change the Status?",
          onActionHandler: () => handleChangeComicStatus(id, status, item),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, handleChangeComicStatus],
  );

  const getAdultImage = (item: ComicItem) => {
    if (item.adultImageType === "17.5+") {
      return item.imageMobileSeventeen || item.imageMobile;
    }

    return item.imageMobile || item.imageMobileSeventeen;
  };
  const columns: Array<IColumn<ComicItem>> = [
    {
      title: "Language",
      dataIndex: "settingLanguage.language",
      width: "70px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[7px]",
      render(_, item) {
        if (!item?.settingLanguage?.language) return "";
        return (
          <span className="capitalize">
            {getNameByCodeLanguage(languagesSupport, item?.settingLanguage?.language?.toString())}
          </span>
        );
      },
    },
    {
      title: "Adult / Non-adult",
      dataIndex: "isAdult",
      width: "130px",
      customHeaderTable: "!px-[10px]",
      render(_, item) {
        if (!item) return "";
        return <span className="capitalize">{item.isAdult ? "Adult" : "Non-adult"}</span>;
      },
    },
    {
      title: "Adult Type",
      dataIndex: "adultImageType",
      width: "130px",
      customHeaderTable: "!px-[10px]",
      render(_, item) {
        if (!item) return "-";
        return (
          <span className="capitalize">
            {item.isAdult === false && "-"}
            {item.isAdult && (item.adultImageType === "19+" ? "Adult(19+)" : "Adult(17.5)")}
          </span>
        );
      },
    },
    {
      title: "Image",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => {
        if (!item) return "";
        const adultImage = getAdultImage(item);

        const images = item.isAdult
          ? [item.imageMobileNonAdult, adultImage]
          : [item.imageMobileNonAdult || adultImage];

        return (
          <div className="flex gap-2">
            {images.filter(Boolean).map((img, idx) => (
              <div
                key={idx}
                className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat cursor-pointer"
                style={{
                  backgroundImage: `url(${convertImageUrl(img)})`,
                }}
                onClick={() => {
                  if (img)
                    dispatch(
                      modalSliceActions.addToQueue({
                        type: "popup/preview-image-modal",
                        propsState: img,
                      }),
                    );
                }}
              ></div>
            ))}
          </div>
        );
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      width: "150px",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => (
        <div className="line-clamp-2 text-ellipsis">{shortenString(item?.title || "", 40)}</div>
      ),
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      width: "130px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[7px]",
      render: (_, item) => <>{moment(item?.createdAt).format("YYYY.MM.DD HH:mm")}</>,
    },
    {
      title: "Release Date",
      dataIndex: "expectedReleaseDate",
      width: "140px",
      customHeaderTable: "!px-[10px]",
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
      width: "100px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[10px]",
      render: (_, item) => (
        <div className="line-clamp-2 text-ellipsis">{item?.description || "-"}</div>
      ),
    },
    {
      title: "Author",
      dataIndex: "author.name",
      width: "50px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[10px]",
    },
    {
      title: "Genre",
      dataIndex: "contentGenres",
      width: "50px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[10px]",

      render: (_, item) => <>{item?.contentGenres?.map((v) => v.genre?.name).join(", ") || "-"}</>,
    },
    {
      title: "Classification",
      dataIndex: "settingClassification.setting.value",
      width: "150px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[10px]",
      render: (_, item) => (
        <></>
        // <>{item?.settingClassification.map((v) => v.setting.value).join(", ")}</>
      ),
    },
    {
      title: "Day",
      dataIndex: "settingDate.setting.value",
      width: "100px",
      customHeaderTable: "!px-[10px]",
      customClassTd: "!px-[10px]",

      render: (_, item) => <></>,
      // <>{item?.settingDate.map((v) => v.setting.value).join(", ")}</>
    },
    {
      title: "Episode",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => <>{item?.episodeCount || 0}</>,
    },
    {
      title: "Views",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => <>{item?.totalViewEpisode || 0}</>,
    },
    // {
    //   title: "Purchases",
    //   render: (_, item) => <>{item?.episodes?.length || 0}</>,
    // },
    {
      title: "Likes Count",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => <>{item?.likeCount || 0}</>,
    },
    {
      title: "Author Payment Format",
      dataIndex: "paymentFormat",
      width: "150px",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => <>0 KRW</>,
    },
    {
      title: "Episode List",
      width: "100px",
      customHeaderTable: "!px-[10px]",
      render: (_, item) => (
        <Button
          className="btn btn-md btn-third w-full"
          onClick={() => handleNavigateToEpisodeList(item?.id as number)}
        >
          Episode List
        </Button>
      ),
    },
    {
      title: "Edit",
      width: "100px",
      customHeaderTable: "!px-[10px]",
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
      customHeaderTable: "!px-[10px]",
      render: (_, item) => (
        <Button
          className={cn(
            "btn btn-md w-full",
            item?.status === STATUS.ACTIVE ? "btn-green-primary" : "btn-primary",
          )}
          onClick={() =>
            handleOpenConfirmChangeStatusComicModal(
              item?.id as number,
              item?.status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE,
              item as any,
            )
          }
        >
          {item?.status === STATUS.ACTIVE ? "Show" : "Hide"}
        </Button>
      ),
    },
  ];

  const handleNavigateToGenreManagement = useCallback(() => {
    router.push("/contents/comics-management/genre-management");
  }, [router]);

  const handleDisplayManagement = useCallback(() => {
    router.push("/contents/comics-management/display-management");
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

  const handleOpenBulkEditAdultImagesModal = useCallback(async () => {
    try {
      const res = await comicApi.getComics({ isAdult: true, limit: 1, page: 1 });
      console.log(res.data.data);
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/bulk-edit-adult-images",
          onActionHandler: () => fetchList(),
          propsState: {
            totalAdult19: res.data.data.adultCountNineteen,
            totalAdult17: res.data.data.adultCountSeventeen,
          },
        }),
      );
    } catch (error) {
      console.log(error);
    }
  }, [dispatch, fetchList]);

  const fetchClassification = useCallback(() => {
    dispatch(comicAsyncActions.getClassificationList());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getGenres({ type: "content" }));
  }, [dispatch]);

  useEffect(() => {
    const savedPageSize = localStorage.getItem("comicsManagementPageSize");
    const limit = savedPageSize
      ? parseInt(savedPageSize, 10)
      : initialStateComic.searchFilter.limit;

    dispatch(
      comicActions.setSearchFilter({
        ...searchFilter,
        limit,
      }),
    );
  }, []);

  useEffect(() => {
    fetchList();
    fetchClassification();
  }, [fetchList, fetchClassification]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex gap-8 justify-between">
          <SearchFilter
            filter={searchFilter}
            onChangeFilters={handleChangeFilters}
            onSearch={handleSearch}
            classifications={classifications}
          />
          <div className="flex gap-4 self-end">
            <Button
              className="btn btn-green-primary btn-md"
              onClick={handleOpenBulkEditAdultImagesModal}
            >
              Bulk Edit Adult Images
            </Button>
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
              size: searchFilter.limit,
              total: comicTotal,
            }}
            loading={isLoading}
            handleChangePage={handleChangePage}
            handleChangeItemPerPage={handleChangeSize}
            customClassForWrapper="overflow-x-auto"
            isDisplayHeaderCenter={true}
            customDisplayData="text-center"
            isRevertIndexNumber={true}
            customClassForNoTh="px-0"
          />
        </div>
      </div>
    </div>
  );
};

export default ComicsManagementComponent;
