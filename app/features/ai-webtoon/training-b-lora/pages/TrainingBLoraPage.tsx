import { IResDetailCharacter } from "@/app/API/CharacterService.type";
import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import DeleteOutlineIcon from "@/app/components/icons/DeleteOutlineIcon";
import Image from "next/image";
import { useRouter } from "next/router";
import FilterTrainingBLora from "../components/FilterTrainingBLora";
import { useTrainCharacterTrainingBLora } from "../hooks/useTrainCharacterTrainingBLora";
import CancelTrainingModal from "@/app/components/modals/CancelTrainingModal";

const TrainingBLoraListPage: React.FC = () => {
  const {
    filters,
    loading,
    limit,
    currentPage,
    listTraining,
    dataWaitingAndOrderNumber,
    searchParams,
    hoveredRow,
    selectedRow,
    getStatusStyle,
    handleMouseEnter,
    handleMouseLeave,
    handleChangePage,
    handleChangeItemPerPage,
    setSearchParams,
    handleOpenConfirmDeleteCharacterTraining,
    setSelectedCharacterId,
    showCancelModal,
    setShowCancelModal,
    handleCancelTraining,
  } = useTrainCharacterTrainingBLora();
  const router = useRouter();

  const columns: IColumn<IResDetailCharacter>[] = [
    {
      title: "No.",
      render: (text, _item, index) => {
        const itemIndex = (currentPage - 1) * limit + Number(index) + 1;
        const formattedIndex = itemIndex.toString().padStart(2, "0");
        return <pre className="font-primary text-[14px]">{formattedIndex}</pre>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Name",
      dataIndex: "name",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{text as string}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Avatar",
      dataIndex: "avatar",
      sortable: false,
      render: (text) => {
        return (
          <>{text ? <Image src={text as string} alt="avatar" width={42} height={42} /> : "-"}</>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Trained Images",
      dataIndex: "countImage",
      sortable: false,
      render: (text, item) => {
        return <p className="text-[14px]">{Number(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text, item) => {
        const orderNumber = dataWaitingAndOrderNumber.find(
          (data) => data.id === item?.id
        )?.orderNumber;

        const { label, style } = getStatusStyle(
          String(text),
          item?.percent ? Number(item.percent) : 0,
          orderNumber
        );

        return (
          <div
            className={`p-1 text-white rounded-lg w-[110px] text-center text-[14px] ${style} ${
              String(text) === "waiting" ? "cursor-pointer" : ""
            }`}
            onClick={() => {
              if (String(text) === "waiting") {
                setSelectedCharacterId(item?.id || null);
                setShowCancelModal(true);
              }
            }}
          >
            {label}
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px] ",
    },
    {
      title: "Details",
      customHeaderTable: "w-[100px]",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                sessionStorage.setItem("trainingId", String(currentPage));
                sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
                router.push(`/ai-management/training-b-lora/character/${item?.id}`);
              }}
            >
              Details
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Train AI",
      customHeaderTable: "w-[100px]",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                sessionStorage.setItem("trainingId", String(currentPage));
                sessionStorage.setItem("selectedRowTrainingId", String(item?.id));
                router.push(`/ai-management/training-b-lora/character/${item?.id}/training`);
              }}
            >
              Details
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              onClick={() => {
                if (item) {
                  handleOpenConfirmDeleteCharacterTraining(item.id);
                }
              }}
            >
              <DeleteOutlineIcon />
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
  ];

  return (
    <div className="h-full pb-7 px-9">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Training B Lora
      </div>
      <div className="h-full pb-7 px-9 grid grid-cols-none grid-rows-[80px_80px_1fr] ">
        <div className="col-span-1">
          <Table
            displayTotal
            additionalFilterComponent={
              <FilterTrainingBLora searchParams={searchParams} setSearchParams={setSearchParams} />
            }
            columns={columns}
            data={listTraining}
            displayIndexNumber={false}
            textNoDataSearch="No admin account found for this search"
            handleChangePage={handleChangePage}
            filter={filters}
            handleChangeItemPerPage={handleChangeItemPerPage}
            loading={loading}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
            handleDeleteSeachKeyword={() => {
              setSearchParams((prev) => ({
                ...prev,
                status: "all",
                gender: "all",
                keyword: "",
              }));
            }}
            onRowMouseEnter={handleMouseEnter}
            onRowMouseLeave={handleMouseLeave}
            hoveredRow={hoveredRow}
            selectedRow={selectedRow}
          />
        </div>
      </div>

      <CancelTrainingModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelTraining}
      />
    </div>
  );
};

export default TrainingBLoraListPage;
