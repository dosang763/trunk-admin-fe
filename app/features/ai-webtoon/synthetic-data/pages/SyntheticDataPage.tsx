import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import { AiWebtoonSyntheticDataType } from "@/app/constants/enumBE";
import { useMemo } from "react";
import ModalNewStorySyntheticData from "../components/ModalNewStorySyntheticData";
import { useSyntheticDataPage } from "../hooks/useSyntheticDataPage";
import { IResListListSyntheticData } from "../types/SyntheticDataTypes";

const SyntheticDataPage: React.FC = () => {
  const {
    isModalOpenNewStory,
    setIsModalOpenNewStory,
    hoveredRow,
    selectedRow,
    loading,
    data,
    filters,
    closeNewStoryModal,
    handleMouseEnter,
    handleMouseLeave,
    handleNewStorySave,
    handleChangePage,
    handleChangeItemPerPage,
    goToDetailPage,
  } = useSyntheticDataPage();

  const columns: IColumn<IResListListSyntheticData>[] = useMemo(
    () => [
      {
        title: "No.",
        customHeaderTable: "w-[50px]",
        render: (_text, _item, index) => {
          const formattedId = (Number(index) + 1).toString().padStart(2, "0");
          return <p className="font-primary">{formattedId}</p>;
        },
      },
      {
        title: "Story",
        width: "200px",
        render: (_text, item) => item?.storyName || null,
        customClassTd: "w-[100px]",
      },
      {
        title: "Qwen Image Edit images",
        render: (_text, item, _index) => {
          return (
            <div className="flex flex-row items-center gap-4">
              {item?.qwenImageEditImagesCount || 0}
              <Button
                className="btn btn-primary btn-md h-[30px] text-[13px]"
                onClick={() => {
                  if (item) {
                    goToDetailPage(item.id, AiWebtoonSyntheticDataType.QwenImageEditImages);
                  }
                }}
              >
                Details
              </Button>
            </div>
          );
        },
      },
      {
        title: "Flux Kontext images",
        render: (_text, item, _index) => {
          return (
            <div className="flex flex-row items-center gap-4">
              {item?.fluxContextImagesCount || 0}
              <Button
                className="btn btn-primary btn-md h-[30px] text-[13px]"
                onClick={() => {
                  if (item) {
                    goToDetailPage(item.id, AiWebtoonSyntheticDataType.FluxContextImages);
                  }
                }}
              >
                Details
              </Button>
            </div>
          );
        },
      },
      {
        title: "B Lora images",
        render: (_text, item, _index) => {
          return (
            <div className="flex flex-row items-center gap-4">
              {item?.bLoraImagesCount || 0}
              <Button
                className="btn btn-primary btn-md h-[30px] text-[13px]"
                onClick={() => {
                  if (item) {
                    goToDetailPage(item.id, AiWebtoonSyntheticDataType.BLoraImages);
                  }
                }}
              >
                Details
              </Button>
            </div>
          );
        },
      },
    ],
    [goToDetailPage]
  );

  return (
    <div className="h-full pb-7 px-9">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Training {">"} Synthetic Data
      </div>
      <div className="flex justify-end gap-4 items-baseline mt-[10px] mb-[21px]">
        <Button
          className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
          onClick={() => setIsModalOpenNewStory(true)}
        >
          <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
          <div className="text-sm">New Story</div>
        </Button>
      </div>
      <Table
        displayTotal
        columns={columns}
        data={data}
        displayIndexNumber={false}
        textNoDataSearch="No admin account found for this search"
        handleChangePage={handleChangePage}
        handleChangeItemPerPage={handleChangeItemPerPage}
        filter={filters}
        loading={loading}
        isDisplayHeaderCenter={true}
        customDisplayData="flex flex-row items-center justify-center"
        onRowMouseEnter={handleMouseEnter}
        onRowMouseLeave={handleMouseLeave}
        hoveredRow={hoveredRow}
        selectedRow={selectedRow}
      />
      <ModalNewStorySyntheticData
        isOpen={isModalOpenNewStory}
        onClose={closeNewStoryModal}
        onSave={handleNewStorySave}
      />
    </div>
  );
};

export default SyntheticDataPage;
