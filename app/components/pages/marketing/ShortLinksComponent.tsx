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

const ShortLinksComponent = () => {
  const [destinationUrl, setDestinationUrl] = useState<string>("");
  const [generatedShortUrl, setGeneratedShortUrl] = useState<string>("");
  const [isCopied, copy] = useCopyClipboard();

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
            <a href={String(val)} target="_blank" rel="noreferrer" className="text-blue-600">
              {val as string}
            </a>
          );
        },
        customClassTd: "min-w-[280px]",
      },
      {
        title: "Link",
        render: (text, item) => {
          return (
            <div className="flex gap-2">
              <Button className="btn btn-secondary btn-sm w-[80px]" onClick={() => copy(item.shortUrl)}>
                Copy
              </Button>
              <Button
                className="btn btn-mono btn-sm w-[80px]"
                onClick={() => window.open(item.shortUrl, "_blank")}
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
          return <div className="wrap-anywhere">{val as string}</div>;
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
          return (
            <div className="flex justify-center">
              <Button className="btn btn-danger btn-sm w-[90px]" onClick={() => handleDelete(item.id)}>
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
      const res = await shortLinksAPI.getShortLinks({ page: filters.page, limit: filters.limit, search: filters.search });
      const data = res.data.data;
      setList(data.data || []);
      setTotal(data.totalRow || 0);
      setTotalPage(data.totalPage || 1);
    } finally {
      setLoading(false);
    }
  }, [filters.page, filters.limit, filters.search]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleConvert = useCallback(async () => {
    if (!destinationUrl.trim()) return;
    const res = await shortLinksAPI.createShortLink({ destinationUrl: destinationUrl.trim() });
    setGeneratedShortUrl(res.data.data.shortUrl);
    fetchList();
  }, [destinationUrl, fetchList]);

  const handleDelete = useCallback(async (id: number) => {
    await shortLinksAPI.deleteShortLink({ id });
    fetchList();
  }, [fetchList]);

  const handleChangePage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const handleChangeItemPerPage = useCallback((limit: number, page: number) => {
    setFilters({ ...filters, limit, page });
  }, [filters]);

  const handleEnterSearch = useCallback(() => {
    setFilters((prev) => ({ ...prev, page: 1 }));
    fetchList();
  }, [fetchList]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Marketing {">"} Short Links
      </div>

      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="font-bold text-[#171717]/90 text-[18px]">Create Short Link</div>
        <div className="gap-6 flex flex-row">
          <div className="flex-1">
            <div className="mb-3 text-[#171717]/70 text-[14px]">Destination URL</div>
            <Input
              type="text"
              className="input-md input-border w-full"
              placeholder="https://smiletoon.com/..."
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button className="btn btn-primary btn-md w-[200px]" onClick={handleConvert}>
              Short URL Conversion
            </Button>
          </div>
        </div>

        <div className="gap-6 flex flex-row">
          <div className="flex-1">
            <div className="mb-3 text-[#171717]/70 text-[14px]">Short URL</div>
            <Input type="text" className="input-md input-border w-full" value={generatedShortUrl} readOnly />
          </div>
          <div className="flex items-end gap-3">
            <Button className={classNames("btn btn-secondary btn-md w-[120px]", { disabled: !generatedShortUrl })} onClick={() => copy(generatedShortUrl)}>
              Copy
            </Button>
            <Button
              className={classNames("btn btn-mono btn-md w-[120px]", { disabled: !generatedShortUrl })}
              onClick={() => generatedShortUrl && window.open(generatedShortUrl, "_blank")}
            >
              View
            </Button>
          </div>
        </div>

        <div className="border-t mt-5">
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
            filter={{ page: filters.page, size: filters.limit, total: total, totalPage: totalPage }}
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
