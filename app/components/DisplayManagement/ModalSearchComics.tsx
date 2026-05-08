import { getNameByCodeLanguage } from "@/app/constants/constant";
import { accessOnOffSettingAsyncActions } from "@/app/features/configuration/accessOnOffSettingSlice";
import { getGenres } from "@/app/features/content/genre/genreSlice";
import { ADULT_STATUS } from "@/app/utils/enum";
import moment from "moment";
import React, { BaseHTMLAttributes, useCallback, useEffect, useMemo, useState } from "react";
import comicApi from "../../features/content/comic/comicApi";
import { comicAsyncActions, ComicFilter } from "../../features/content/comic/comicSlice";
import { ComicItem, TClassificationItem } from "../../features/content/comic/comicType";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import SelectBox from "../bases/SelectBox";
import Table, { IColumn } from "../commons/Table";
import { adultOptions } from "../pages/comics-management/helper";
type IComicsDisplayWith = {
  id: number;
  content: { imagePc: string; imageMobile: string; title: string };
  genre: { name: string };
};
export interface ModalSearchComicsProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  idsSelected: number[];
  filterDefault: Partial<ComicFilter>;
  maxItems?: number | undefined;
  onSave?: (data: IComicsDisplayWith[]) => void;
  isBannerModal?: boolean;
}

const searchOptions = [
  { label: "Title", value: "title" },
  { label: "Author", value: "author" },
];

const _filterDefault: ComicFilter = {
  page: 1,
  limit: 20,
  searchBy: "title",
  isComicRelease: true,
  genre: undefined,
  isMainBanner: false,
};

export default function ModalSearchComics({
  container,
  idsSelected,
  filterDefault,
  maxItems,
  onSave,
}: ModalSearchComicsProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const { genres } = useAppSelector((state) => state.genre);
  const { classifications } = useAppSelector((state) => state.comic);
  const [loading, setLoading] = useState<boolean>(true);
  const [comics, setComics] = useState<ComicItem[]>([]);
  const [comicsSelected, setComicsSelected] = useState<ComicItem[]>([]);
  const [comicTotal, setComicTotal] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState<ComicFilter>({
    ..._filterDefault,
    ...filterDefault,
    isAdult:
      filterDefault.isAdult === ADULT_STATUS.TRUE
        ? true
        : filterDefault.isAdult === ADULT_STATUS.FALSE
        ? false
        : undefined,
  });
  const [searchFilterDraft, setSearchFilterDraft] = useState<ComicFilter>({
    ..._filterDefault,
    ...filterDefault,
  });

  const { settingContentDate } = useAppSelector((state) => state.accessOnOffSetting);
  useEffect(() => {
    dispatch(accessOnOffSettingAsyncActions.fetchAdminSettingContentDate());
  }, [dispatch]);

  const genreOptions = useMemo(() => {
    return [
      { label: "Genre", value: 0 },
      ...genres.map((genre) => ({
        label: genre.name,
        value: genre.id,
      })),
    ];
  }, [genres]);

  useEffect(() => {
    dispatch(comicAsyncActions.getClassificationList());
    dispatch(getGenres({ type: "content" }));
  }, [dispatch]);

  const handleOnClickConfirmButton = useCallback(async () => {
    const mappedData = comicsSelected.map((v) => ({
      id: v.id,
      content: {
        id: v.id,
        imagePc: v.imagePc,
        imagePcNonAdult: v.imagePcNonAdult,
        imageMobile: v.imageMobile,
        imageMobileNonAdult: v.imageMobileNonAdult,
        title: v.title,
        mainBanner: v.mainBanner,
        mainBannerNonAdult: v.mainBannerNonAdult,
        isAdult: v.isAdult,
      },
      isAdult: v.isAdult,
      genre: { name: v.title },
    }));
    if (maxItems && comicsSelected.length > maxItems) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Maximum selection exceeded",
          description: `You can only select up to ${maxItems} items`,
          type: "danger",
        })
      );
    } else {
      onSave?.(mappedData);
      dispatch(modalSliceActions.shiftFromQueue());
    }
  }, [comicsSelected, dispatch, onSave, maxItems]);

  const handleOnClickCancelButton = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const fetchClassification = useCallback(() => {
    dispatch(comicAsyncActions.getClassificationList());
  }, [dispatch]);

  useEffect(() => {
    fetchClassification();
  }, [fetchClassification]);

  const transformSearchFilter = useCallback(() => {
    const transformFilter: any = {
      ...searchFilterDraft,
      title:
        searchFilterDraft.searchBy === "title" || !searchFilterDraft.searchBy
          ? searchFilterDraft.search
          : undefined,
      author: searchFilterDraft.searchBy === "author" ? searchFilterDraft.search : undefined,
      isAdult:
        searchFilterDraft.isAdult === ADULT_STATUS.TRUE
          ? true
          : searchFilterDraft.isAdult === ADULT_STATUS.FALSE
          ? false
          : undefined,
    };
    setSearchFilter((preV) => ({ ...preV, ...transformFilter }));
  }, [searchFilter, setSearchFilter, searchFilterDraft]);

  const columns: Array<IColumn<ComicItem>> = [
    {
      title: "Language",
      dataIndex: "settingLanguage.language",
      width: "150px",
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
      title: "Image",
      render: (_, item) => {
        const isAdult = Boolean(item?.isAdult);
        const isMainBanner = Boolean(searchFilterDraft.isMainBanner);
        const imageSrc = isMainBanner
          ? isAdult
            ? item?.mainBanner
            : item?.mainBannerNonAdult || ""
          : isAdult
          ? item?.imagePc
          : item?.imagePcNonAdult || "";

        return (
          <div
            className="w-[48px] h-[48px] bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: imageSrc ? `url(${imageSrc})` : undefined }}
          ></div>
        );
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      width: "150px",
      render: (_, item) => <div>{item?.title}</div>,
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
      title: "Author",
      width: "150px",
      render: (_, item) => <div>{item?.author.name}</div>,
    },
    {
      title: "Genre",
      dataIndex: "contentGenres",
      width: "150px",
      render: (_, item) => <>{item?.contentGenres?.map((v) => v.genre?.name).join(", ") || "-"}</>,
    },
    {
      title: "Classification",
      width: "150px",
      render: (_, item) => (
        <div>{item?.settingClassification.map((v) => v.setting.value).join(", ")}</div>
      ),
    },
    {
      title: "Day",
      dataIndex: "day",
      width: "100px",
      render: (_, item) => <div>{item?.settingDate.map((v) => v.setting.value).join(", ")}</div>,
    },
  ];

  const handleChangePage = useCallback((page: number) => {
    setSearchFilter((f) => ({ ...f, page }));
  }, []);

  const handleChangeSize = useCallback((size: number) => {
    setSearchFilter((f) => ({ ...f, page: 1, limit: size }));
  }, []);

  const searchComics = useCallback(
    (searchFilter: ComicFilter) => {
      setLoading(true);

      const res = comicApi
        .getComics(searchFilter as any)
        .then((response) => {
          setComics(response.data.data.contents);
          setComicTotal(response.data.data.total);
        })
        .catch(() => {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "System error!",
              description: "",
              type: "danger",
            })
          );
        })
        .finally(() => {
          setLoading(false);
        });
      return res;
    },
    [searchFilter]
  );

  useEffect(() => {
    searchComics(searchFilter);
  }, [searchComics, searchFilter]);

  return (
    <Modal container={container} className="w-[1700px] max-w-full min-h-[835px] max-h-[80vh]">
      <div className="w-modal text-[28px] leading-[40px] font-bold mb-3">Search</div>
      <div className="border-t mt-5 min-h-[670px]">
        <div className="flex items-center gap-4 mt-4">
          <div className="text-sm w-1/12">Search</div>
          <div className="flex gap-2">
            <SelectBox
              defaultValue={Number(filterDefault.isAdult) || 1}
              options={adultOptions}
              onChange={(value) => setSearchFilterDraft((f) => ({ ...f, isAdult: value as any }))}
              customClassName={"text-[14px] w-[200px] !bg-[#171717]/10 !cursor-not-allowed"}
              placeholder="Adult / Non-adult"
              disabled
            />
            <SelectBox
              defaultValue={searchFilterDraft.genre}
              options={genreOptions}
              onChange={(value) => setSearchFilterDraft((f) => ({ ...f, genre: Number(value) }))}
              customClassName="text-[14px] w-[200px]"
              placeholder="Genre"
            />

            <SelectBox
              defaultValue={searchFilterDraft.classification}
              options={classifications.map((classification: TClassificationItem) => ({
                label: classification.value,
                value: classification.id,
              }))}
              onChange={(value) =>
                setSearchFilterDraft((f) => ({ ...f, classification: value as any }))
              }
              customClassName="text-[14px] w-[200px]"
              placeholder="Classification"
            />

            <SelectBox
              defaultValue={searchFilterDraft.dateId}
              options={settingContentDate.map((item) => ({ label: item.value, value: item.id }))}
              onChange={(value) => setSearchFilterDraft((f) => ({ ...f, dateId: value as any }))}
              customClassName="text-[14px] w-[200px]"
              placeholder="Day"
            />

            <SelectBox
              defaultValue={searchFilterDraft.searchBy}
              options={searchOptions}
              onChange={(value) => setSearchFilterDraft((f) => ({ ...f, searchBy: value as any }))}
              customClassName="text-[14px] !min-w-[200px]"
            />

            <Input
              className="input-sm input-border input-date text-[14px] min-w-[200px]"
              value={searchFilterDraft.search}
              onChange={(e) => setSearchFilterDraft((f) => ({ ...f, search: e.target.value }))}
            />
            <Button className="btn btn-primary btn-md" onClick={() => transformSearchFilter()}>
              Search
            </Button>
          </div>
        </div>
        <Table
          displayTotal
          columns={columns}
          data={comics}
          filter={{
            page: searchFilter.page,
            size: searchFilter.limit,
            total: comicTotal,
          }}
          handleChangePage={handleChangePage}
          handleChangeItemPerPage={handleChangeSize}
          customClassForWrapper="overflow-x-auto"
          isDisplayHeaderCenter={true}
          customDisplayData="text-center"
          isRevertIndexNumber={true}
          // Check box
          idsSelected={idsSelected}
          displayCheckbox={true}
          hideCheckboxAll={true}
          handleChecked={(listChecked) => {
            setComicsSelected(
              comics.filter((item, index) => {
                return listChecked[index];
              })
            );
          }}
          // Footer
          // hideSizeOptions
          // Loading
          loading={loading}
        />
      </div>
      <div className="grid grid-cols-2 gap-x-5 w-[300px] m-auto">
        <Button className="btn btn-primary btn-md" onClick={handleOnClickConfirmButton}>
          Add
        </Button>
        <Button onClick={handleOnClickCancelButton} type="button" className="btn btn-mono btn-md">
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
