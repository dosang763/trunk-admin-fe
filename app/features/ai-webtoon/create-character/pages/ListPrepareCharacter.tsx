import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import Table, { IColumn } from "@/app/components/commons/Table";
import CheckedSumIcon from "@/app/components/icons/CheckedSumICon";
import DeleteOutlineIcon from "@/app/components/icons/DeleteOutlineIcon";
import EditSumIcon from "@/app/components/icons/EditSumIcon";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import SearchIcon2 from "@/app/components/icons/SearchIcon2";
import moment from "moment";
import NewCharacterModal from "../components/NewCharacterModal";
import { useListPrepareCharacter } from "../hooks/useListPrepareCharacter";
import { IResListPrepareCharacter } from "../types/ListPrepareCharacterTypes";

const listTypeSearch = [
  { label: "Character Name", value: "character_name" },
  { label: "Admin Name", value: "admin_name" },
];
const genderOptions = [
  { label: "All", value: "" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const ListPrepareCharacter = () => {
  const {
    // State
    limitPage,
    filters,
    loading,
    dataStory,
    currentPage,
    isModalOpen,
    noteRef,
    editingNoteId,
    updatedNote,
    hoveredRow,
    selectedRow,
    searchParams,
    fromDatePicker,
    toDatePicker,

    // Handlers
    goToDetailPage,
    getStatusStyle,
    handleChangeNote,
    handleEditChapterTitle,
    handleMouseEnter,
    handleMouseLeave,
    handleSearch,
    handleKeyPress,
    handleBlurInput,
    handleOpenConfirmDelete,
    handleSaveChapterTitle,
    handleChangePage,
    handleChangeItemPerPage,
    handleNewCharacter,
    openModal,
    closeModal,

    // Setters
    setSearchParams,
  } = useListPrepareCharacter();

  const columns: IColumn<IResListPrepareCharacter>[] = [
    {
      title: "No.",
      dataIndex: "id",
      render: (text, item, index) => {
        const itemIndex = (currentPage - 1) * limitPage + Number(index) + 1;
        const formattedIndex = itemIndex.toString().padStart(2, "0");
        return <pre className="font-primary text-[14px]">{formattedIndex}</pre>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Creation Date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text, item) => {
        const date = item?.createdAt;
        return moment(date).format("YYYY-MM-DD HH:mm");
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Name",
      dataIndex: "name",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{String(text)}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Gender",
      dataIndex: "gender",
      sortable: false,
      render: (text, item) => {
        return <p className="text-[14px] capitalize">{item?.gender}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Note",
      dataIndex: "note",
      sortable: false,
      render: (_text, item) => {
        if (!item) return null;

        const isEditing = editingNoteId === item.id;

        return (
          <>
            <div className="text-[14px] w-full">
              <div className="w-full ">
                {isEditing ? (
                  <div className="flex w-full items-center gap-[10px] justify-between  pr-[10px]">
                    <textarea
                      ref={noteRef}
                      className="border p-2 w-[300px] rounded-lg outline-none overflow-hidden"
                      value={updatedNote}
                      onChange={handleChangeNote}
                      rows={1}
                    />
                    <Button
                      onClick={() =>
                        handleSaveChapterTitle(
                          item.id,
                          item.note || "",
                          item.name || "",
                          item.gender || ""
                        )
                      }
                    >
                      <CheckedSumIcon />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center w-full justify-center gap-[5px]">
                    <p className="whitespace-pre-wrap text-[14px]">{item.note}</p>
                    <Button onClick={() => handleEditChapterTitle(item.id, item.note || "")}>
                      <EditSumIcon />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </>
        );
      },
      customHeaderTable: "w-[20%]",

      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Admin",
      dataIndex: "admin",
      sortable: false,
      render: (text, item) => {
        return <p className="text-[14px]">{item?.admin?.username}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text, item) => {
        const { label, style } = getStatusStyle(String(item?.status));
        return (
          <div className={`p-1 text-white rounded-lg w-[133px] text-center text-[13px] ${style}`}>
            {label}
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Generate",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md h-[30px] text-[13px]"
              onClick={() => {
                if (item) {
                  goToDetailPage(item.id);
                }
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
                  handleOpenConfirmDelete(item.id);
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
    <div className="grid grid-cols-none grid-rows-[80px_80px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Create Character
      </div>

      <div className="col-span-1">
        <Table
          // displayTotal
          additionalFilterComponent={
            <div className="flex items-start gap-3 w-full justify-between">
              <div className="relative flex items-center gap-2 ml-[10px]">
                <p className="w-[110px]">Creation Date:</p>
                <input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px] !border-[1px]"
                  value={searchParams.fromDate || ""}
                  min={fromDatePicker.minDate}
                  max={fromDatePicker.maxDate}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      fromDate: e.target.value,
                    }))
                  }
                  placeholder="From"
                  onBlur={(e) => handleBlurInput(e.target.value, "from")}
                  required={true}
                />
                <input
                  type="date"
                  className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px] !border-[1px]"
                  value={searchParams.toDate || ""}
                  min={toDatePicker.minDate}
                  // max={toDatePicker.maxDate}
                  onChange={(e) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      toDate: e.target.value,
                    }))
                  }
                  placeholder="To"
                  onBlur={(e) => handleBlurInput(e.target.value, "to")}
                  required={true}
                />
                <SelectBox
                  options={genderOptions}
                  onChange={(value: string | number) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      gender: value.toString(),
                    }))
                  }
                  defaultValue={searchParams.gender}
                  customClassName="text-[14px] !w-[150px] !border-[1px]"
                />
                <SelectBox
                  options={listTypeSearch}
                  onChange={(value: string | number) =>
                    setSearchParams((prev) => ({
                      ...prev,
                      searchType: value.toString(),
                    }))
                  }
                  defaultValue={searchParams.searchType}
                  customClassName="text-[14px] !w-[150px] !border-[1px]"
                />
                <div className="relative w-[250px]">
                  <Input
                    type="text"
                    value={searchParams.keyword}
                    onChange={(e) =>
                      setSearchParams((prev) => ({
                        ...prev,
                        keyword: e.target.value,
                      }))
                    }
                    onKeyPress={handleKeyPress}
                    className="px-3 py-[6px] pl-9 border rounded-lg w-full"
                  />
                  <div
                    className="btn rounded-none border-0 flex justify-center items-center absolute left-[13px] top-[10px]"
                    onClick={handleSearch}
                  >
                    <div className="h-icon-sm grow-0 shrink-0 w-5">
                      <SearchIcon2 />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSearch} className="btn btn-primary h-[38px] px-4 rounded-lg">
                  Search
                </Button>
              </div>
              <div className="flex items-start gap-3 ">
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={openModal}
                    className="btn btn-primary px-3 py-[10px] rounded-lg "
                  >
                    <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
                    <div className="text-sm">New Character</div>
                  </Button>
                </div>
              </div>
            </div>
          }
          columns={columns}
          data={dataStory}
          displayIndexNumber={false}
          textNoDataSearch="No stories found for this search"
          handleChangePage={handleChangePage}
          filter={filters}
          handleChangeItemPerPage={handleChangeItemPerPage}
          loading={loading}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
          onRowMouseEnter={handleMouseEnter}
          onRowMouseLeave={handleMouseLeave}
          hoveredRow={hoveredRow}
          selectedRow={selectedRow}
        />
      </div>

      <NewCharacterModal isOpen={isModalOpen} onClose={closeModal} onSave={handleNewCharacter} />
    </div>
  );
};

export default ListPrepareCharacter;
