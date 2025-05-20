import moment from "moment";
import React, { BaseHTMLAttributes, useCallback, useEffect, useState } from "react";
import comicApi from "../../features/content/comic/comicApi";
import {
  ComicFilter,
  EWebtoonComicsClassificationFilter,
  EWebtoonComicsDayFilter,
  EWebtoonComicsPaymentFormatFilter,
  EWebtoonComicsStatusFilter,
  EWebtoonLandingSiteFilter,
} from "../../features/content/comic/comicSlice";
import { ComicItem } from "../../features/content/comic/comicType";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { IComicsDisplay } from "../../shared/types/comics";
import { shortenString } from "../../utils/format";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import SelectBox from "../bases/SelectBox";
import Table, { IColumn } from "../commons/Table";
import { EEventPartnerSite } from "../../features/event/eventListSlice";

export interface ModalSearchComicsProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  idsSelected: number[];
  filterDefault: Partial<ComicFilter>;
  onSave?: (data: IComicsDisplay[]) => void;
}

const searchOptions = [
  { label: "Author", value: "author" },
  { label: "Title", value: "title" },
];

const _filterDefault: ComicFilter = {
  page: 1,
  take: 5,
  landingSite: EWebtoonLandingSiteFilter.ALL,
  status: EWebtoonComicsStatusFilter.ALL,
  classification: EWebtoonComicsClassificationFilter.ALL,
  day: EWebtoonComicsDayFilter.ALL,
  paymentFormat: EWebtoonComicsPaymentFormatFilter.ALL,
  searchBy: "title",
  isComicRelease: true,
};

export default function ModalSearchComics({
  container,
  idsSelected,
  filterDefault,
  onSave,
}: ModalSearchComicsProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState<boolean>(true);
  const [comics, setComics] = useState<ComicItem[]>([]);
  const [comicsSelected, setComicsSelected] = useState<ComicItem[]>([]);
  const [comicTotal, setComicTotal] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState<ComicFilter>({
    ..._filterDefault,
    ...filterDefault,
  });
  const [searchFilterDraft, setSearchFilterDraft] = useState<ComicFilter>({
    ..._filterDefault,
    ...filterDefault,
  });

  const handleOnClickConfirmButton = useCallback(async () => {
    onSave?.(
      comicsSelected.map((v) => ({
        id: v.id,
        title: v.title,
        views: v.views,
        imagePcThumbnail: v.imagePcThumbnail,
        imageMobileThumbnail: v.imageMobileThumbnail,
        webtoonGenre: {
          id: v.webtoonGenre.id,
          title: v.webtoonGenre.title,
        },
        webtoonComicsDisplay: {},
        dataStatistic: v.dataStatistic,
      })),
    );
    dispatch(modalSliceActions.shiftFromQueue());
  }, [comicsSelected, dispatch, onSave]);

  const handleOnClickCancelButton = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const columns: Array<IColumn<ComicItem>> = [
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
        <div className="line-clamp-1 text-ellipsis" title={item?.title}>
          {shortenString(item?.title || "", 40)}
        </div>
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
        <div className="line-clamp-1 text-ellipsis" title={item?.description}>
          {item?.description || "-"}
        </div>
      ),
    },
    {
      title: "Author",
      width: "150px",
      render: (_, item) => (
        <div>
          {item?.landingSite === EEventPartnerSite.TOOTHREE
            ? item?.webtoonAuthor?.name
            : item?.authorName}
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
        <div
          className="capitalize line-clamp-1 text-ellipsis"
          title={item?.classification.toString().replaceAll(",", ", ")}
        >
          {item?.classification.toString().replaceAll(",", ", ")}
        </div>
      ),
    },
    {
      title: "Day",
      dataIndex: "day",
      width: "100px",
      render: (_, item) => (
        <div
          className="capitalize line-clamp-1 text-ellipsis"
          title={item?.day.toString().replaceAll(",", ", ")}
        >
          {item?.day.toString().replaceAll(",", ", ")}
        </div>
      ),
    },
  ];

  const handleChangePage = useCallback((page: number) => {
    setSearchFilter((f) => ({ ...f, page }));
  }, []);

  const handleChangeSize = useCallback((size: number) => {
    setSearchFilter((f) => ({ ...f, page: 1, take: size }));
  }, []);

  const searchComics = useCallback((searchFilter: ComicFilter) => {
    setLoading(true);

    const res = comicApi
      .getComics(searchFilter)
      .then((response) => {
        setComics(response.data.data);
        setComicTotal(response.data.total);
      })
      .catch((err) => {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "System error!",
            description: "",
            type: "danger",
          }),
        );
      })
      .finally(() => {
        setLoading(false);
      });
    return res;
  }, []);

  useEffect(() => {
    searchComics(searchFilter);
  }, [searchComics, searchFilter]);

  return (
    <Modal
      container={container}
      className="min-w-[1500px] max-w-[1500px] min-h-[835px] max-h-[80vh]"
    >
      <div className="w-modal text-[28px] leading-[40px] font-bold mb-3">Search</div>
      <div className="border-t mt-5 min-h-[670px]">
        <div className="flex items-center gap-4 mt-4">
          <div className="text-sm w-1/12">Search</div>
          <div className="flex gap-2">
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
            <Button
              className="btn btn-primary btn-md"
              onClick={() => {
                setSearchFilter((preV) => ({ ...preV, ...searchFilterDraft }));
              }}
            >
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
            size: searchFilter.take,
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
            console.log("key, list >>> ", listChecked);

            setComicsSelected(
              comics.filter((item, index) => {
                return listChecked[index];
              }),
            );
          }}
          // Footer
          hideSizeOptions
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
