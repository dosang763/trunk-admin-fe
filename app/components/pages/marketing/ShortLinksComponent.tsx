import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "../../bases/Button";
import { Input } from "../../bases/Input";
import Table, { IColumn } from "../../commons/Table";
import shortLinksAPI, {
  TShortLinkItem,
  TShortLinksListRequest,
} from "@/app/features/marketing/shortLinksAPI";
import useCopyClipboard from "@/app/hooks/useCopyToClipboard";
import { formatDate } from "@/app/utils/formatDate";
import classNames from "classnames";
import { useAppDispatch } from "@/app/hooks/common";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { modalSliceActions } from "@/app/features/modal/modal";
import useDebounce from "@/app/hooks/useDebounce";

const ShortLinksComponent = () => {
  const dispatch = useAppDispatch();
  const [destinationUrl, setDestinationUrl] = useState<string>("");
  const [generatedShortUrl, setGeneratedShortUrl] = useState<string>("");
  const [isCopied, copy] = useCopyClipboard();

  const normalizeUrl = useCallback((s: string) => s.replace(/`/g, "").trim(), []);

  const [list, setList] = useState<TShortLinkItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [filters, setFilters] = useState<Required<TShortLinksListRequest>>({
    page: 1,
    limit: 10,
    search: "",
  });
  const [total, setTotal] = useState<number>(0);
  const [totalPage, setTotalPage] = useState<number>(1);

  const columns: IColumn<TShortLinkItem>[] = useMemo(
    () => [
      {
        title: "Short URL",
        dataIndex: "shortUrl",
        render: (val) => {
          return (
            <a
              href={normalizeUrl(String(val))}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600"
            >
              {normalizeUrl(val as string)}
            </a>
          );
        },
        customClassTd: "min-w-[280px]",
      },
      {
        title: "Link",
        render: (text, item) => {
          if (!item) return null;
          return (
            <div className="flex gap-2">
              <Button
                className="btn btn-secondary btn-sm w-[80px]"
                onClick={() => copy(normalizeUrl(item.shortUrl))}
              >
                Copy
              </Button>
              <Button
                className="btn btn-mono btn-sm w-[80px]"
                onClick={() => window.open(normalizeUrl(item.shortUrl), "_blank")}
              >
                View
              </Button>
            </div>
          );
        },
        customClassTd: "min-w-[180px]",
      },
      {
        title: "Destination URL",
        dataIndex: "destinationUrl",
        render: (val) => {
          return <div className="wrap-anywhere">{normalizeUrl(val as string)}</div>;
        },
        customClassTd: "min-w-[420px]",
      },
      {
        title: "Create Date",
        dataIndex: "createdAt",
        render: (val) => {
          return <>{formatDate(String(val), "YYYY-MM-DD HH:mm:ss", true)}</>;
        },
        customClassTd: "min-w-[180px] text-center",
      },
      {
        title: "Delete",
        render: (text, item) => {
          if (!item) return null;
          return (
            <div className="flex justify-center">
              <Button
                className="btn btn-primary btn-sm w-[90px]"
                onClick={() => handleDelete(item.id)}
              >
                Delete
              </Button>
            </div>
          );
        },
        customClassTd: "min-w-[120px]",
      },
    ],
    [copy]
  );

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const res = await shortLinksAPI.getShortLinks({
        page: filters.page,
        limit: filters.limit,
        search: filters.search,
      });
      const data = res.data.data;
      setList(data.data || []);
      setTotal(data.total || 0);
      setTotalPage(data.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [filters.page, filters.limit, filters.search]);

  const paramsQuery = useMemo(
    () => ({ page: filters.page, limit: filters.limit, search: filters.search }),
    [filters.page, filters.limit, filters.search]
  );

  const paramsDebounce = useDebounce(paramsQuery, 400);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await shortLinksAPI.getShortLinks(paramsDebounce);
        const data = res.data.data;
        setList(data.data || []);
        setTotal(data.total || 0);
        setTotalPage(data.totalPages || 1);
      } finally {
        setLoading(false);
      }
    })();
  }, [paramsDebounce]);

  const handleConvert = useCallback(async () => {
    const url = destinationUrl.trim();
    if (!url) return;
    try {
      const res = await shortLinksAPI.createShortLink({ destinationUrl: url });
      setGeneratedShortUrl(normalizeUrl(res.data.data.shortUrl));
      dispatch(
        toastMessageActions.addToastMessage({ title: "Created short URL", type: "success" })
      );
      fetchList();
    } catch (err) {
      dispatch(toastMessageActions.addToastMessage({ title: "Create failed", type: "danger" }));
    }
  }, [destinationUrl, fetchList, dispatch, normalizeUrl]);

  const handleDelete = useCallback(
    async (id: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this short URL?",
          onActionHandler: async () => {
            try {
              const res = await shortLinksAPI.deleteShortLink({ id });
              if (res) {
                dispatch(
                  toastMessageActions.addToastMessage({ title: "Deleted", type: "success" })
                );
                fetchList();
              }
            } catch {
              dispatch(
                toastMessageActions.addToastMessage({ title: "Delete failed", type: "danger" })
              );
            }
          },
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center whitespace-pre-wrap",
        })
      );
    },
    [dispatch, fetchList]
  );

  const handleChangePage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      setFilters({ ...filters, limit, page });
    },
    [filters]
  );

  const handleEnterSearch = useCallback(() => {
    setFilters((prev) => ({ ...prev, page: 1 }));
    fetchList();
  }, [fetchList]);

  return (
    <div className="h-full pb-7">
      <div className="flex flex-col gap-5 h-full pb-7 px-9 mt-3 overflow-auto">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 border-b pb-3">
          Admin {">"} Marketing {">"} Short Links
        </div>
        <div className="relative pt-5 flex flex-col gap-5 border p-5">
          <div className="font-bold text-[#171717]/90 text-[18px] mb-[20px]">Create Short Link</div>
          <div className="gap-6 flex flex-row">
            <div className="flex-1">
              <div className="mb-3 text-[#171717]/70 text-[14px]">Destination URL</div>
              <Input
                type="text"
                className="input-md input-border w-full h-[40px]"
                placeholder="https://smiletoon.com/..."
                value={destinationUrl}
                onChange={(e) => setDestinationUrl(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button className="btn btn-primary btn-md w-[200px] h-[40px]" onClick={handleConvert}>
                Short URL Conversion
              </Button>
            </div>
          </div>

          <div className="gap-6 flex flex-row">
            <div className="flex-1">
              <div className="mb-3 text-[#171717]/70 text-[14px]">Short URL</div>
              <Input
                type="text"
                className="input-md input-border w-full h-[40px]"
                value={generatedShortUrl}
                readOnly
              />
            </div>
            <div className="flex items-end gap-3">
              <Button
                className={classNames("btn btn-secondary btn-md w-[120px] h-[40px]", {
                  disabled: !generatedShortUrl,
                })}
                onClick={() => copy(generatedShortUrl)}
              >
                Copy
              </Button>
              <Button
                className={classNames("btn btn-mono btn-md w-[120px] h-[40px]", {
                  disabled: !generatedShortUrl,
                })}
                onClick={() =>
                  generatedShortUrl && window.open(normalizeUrl(generatedShortUrl), "_blank")
                }
              >
                View
              </Button>
            </div>
          </div>
        </div>
        <div className="col-span-1 mt-[213px]">
          <div className="flex items-center justify-between mb-5">
            <div className="text-black/50">
              Total: <b className="text-[#171717]">{total}</b>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                className="input-sm input-border"
                placeholder="Search"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                onKeyUp={(e) => {
                  if (e.code === "Enter" || (e as any).keyCode === 13) handleEnterSearch();
                }}
              />
              <Button className="btn btn-primary btn-md w-[100px]" onClick={handleEnterSearch}>
                Search
              </Button>
            </div>
          </div>
          <Table
            columns={columns}
            data={list}
            loading={loading}
            handleChangePage={handleChangePage}
            filter={{
              page: filters.page,
              size: filters.limit,
              total: total,
              totalPage: totalPage,
            }}
            handleChangeItemPerPage={handleChangeItemPerPage}
            isRevertIndexNumber={true}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
          />
        </div>
      </div>
    </div>
  );
};

export default ShortLinksComponent;
