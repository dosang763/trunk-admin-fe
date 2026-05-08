import { Button } from "@/app/components/bases/Button";
import Tooltip from "@/app/components/bases/Tooltip";
import Table, { IColumn } from "@/app/components/commons/Table";
import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useState } from "react";
import FilterLettering from "../components/FilterLettering";
import { useLetteringPage } from "../hooks/useLetteringPage";
import { LetteringItem } from "../services/LetteringService.type";

const LetteringPage = () => {
  const router = useRouter();
  const {
    loading,
    limitPage,
    currentPage,
    searchParams,
    setSearchParams,
    handleChangePage,
    handleChangeItemPerPage,
    dataLettering,
    filters,
    setListDeleteChecked,
    handleOpenConfirmDelete,
    languages,
    letteringTypes,
  } = useLetteringPage();

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [selectedRow] = useState<number | null>(null);

  const columns: IColumn<LetteringItem>[] = [
    {
      title: "No.",
      dataIndex: "id",
      render: (_text, _item, index) => {
        const itemIndex = (currentPage - 1) * limitPage + Number(index) + 1;
        const formattedIndex = itemIndex.toString().padStart(2, "0");
        return <div className="text-center">{formattedIndex}</div>;
      },
      customClassTd: "!py-[5px] h-[42px] !pl-0",
      customHeaderTable: "pl-0",
    },

    {
      title: "Type",
      dataIndex: "aiLetteringType",
      sortable: false,
      render: (_text, item) => {
        return <div className="text-center">{item?.aiLetteringType?.title}</div>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Classification",
      dataIndex: "classification",
      sortable: false,
      render: (_text, item) => {
        return <div className="capitalize text-center">{item?.classification}</div>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Language",
      dataIndex: "aiLetteringLanguage",
      sortable: false,
      render: (text, item) => {
        return <div className="">{item?.aiLetteringLanguage?.title}</div>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },

    {
      title: "Name",
      dataIndex: "name",
      sortable: false,
      render: (_text, item) => {
        return (
          <div className="text-center">
            <Tooltip
              className="text-[12px] w-[270px] text-start"
              message={item?.name as string}
              position="left"
            >
              <div className=" max-w-[270px] overflow-hidden text-ellipsis whitespace-nowrap">
                {item?.name}
              </div>
            </Tooltip>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      sortable: false,
      render: (_text, item) => {
        const date = item?.createdAt;
        return <div className="text-center">{moment(date).format("YYYY-MM-DD HH:mm")}</div>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Image",
      dataIndex: "thumbnailUrl",
      render: (text) => {
        return (
          <>{text ? <Image src={text as string} alt="avatar" width={42} height={42} /> : "-"}</>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },

    {
      title: "Edit",
      dataIndex: "id",
      sortable: false,
      render: (_text) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                if (_text) {
                  router.push(`/ai-management/lettering/edit/${_text}`);
                }
              }}
            >
              Edit
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
  ];

  return (
    <div className="grid grid-cols-none grid-rows-[80px_80px_1fr] h-full pb-7 mt-3">
      <div className="px-9">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          Admin {">"} AI Webtoon {">"} Lettering
        </div>
        <div className="col-span-1">
          <Table
            displayTotal
            additionalFilterComponent={
              <FilterLettering
                searchParams={searchParams}
                languages={languages}
                letteringTypes={letteringTypes}
                setSearchParams={setSearchParams}
              />
            }
            listBtnCheckbox={["Delete"]}
            columns={columns}
            data={dataLettering}
            displayIndexNumber={false}
            textNoDataSearch="No stories found for this search"
            handleChangePage={handleChangePage}
            filter={filters}
            handleChangeItemPerPage={handleChangeItemPerPage}
            loading={loading}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
            onRowMouseEnter={(id) => setHoveredRow(id)}
            onRowMouseLeave={() => setHoveredRow(null)}
            hoveredRow={hoveredRow}
            selectedRow={selectedRow}
            displayCheckbox
            handleClickBtnCheckbox={(key, listCheckbox) =>
              handleOpenConfirmDelete(Number(key), listCheckbox)
            }
            handleChecked={(listChecked) => {
              const checkeds = dataLettering.filter((item, index) => {
                return listChecked[index];
              });
              setListDeleteChecked(checkeds.map((item) => Number(item.id)));
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default LetteringPage;
