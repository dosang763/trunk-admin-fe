import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import DeleteOutlineIcon from "@/app/components/icons/DeleteOutlineIcon";
import { useCallback, useState } from "react";
import { ISamplePrompts } from "../API/CharacterService.type";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch } from "../hooks/common";
import AddSampleModal from "./modals/AddSampleModal";
interface SampleTableProps {
  data: ISamplePrompts[];
  isLoading: boolean;
  handAddSamplePromp: (value: string) => void;
  handDeleteSamplePromp: (uuid: string) => void;
}

const SampleTable: React.FC<SampleTableProps> = ({
  data,
  isLoading,
  handAddSamplePromp,
  handDeleteSamplePromp,
}) => {
  const [isOpenAddSampleModal, setIsOpenAddSampleModal] = useState<boolean>(false);
  const dispatch = useAppDispatch();

  const onConfirmAddSample = useCallback(
    async (value: string) => {
      await handAddSamplePromp(value);
      setIsOpenAddSampleModal(false);
    },
    [handAddSamplePromp]
  );

  const handleOpenConfirmDeleteSamplePromp = useCallback(
    (uuid: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this prompt?",
          onActionHandler: () => handDeleteSamplePromp(uuid),
          confirmText: "Delete",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center  whitespace-pre-wrap",
        })
      );
    },
    [handDeleteSamplePromp, dispatch]
  );

  const columns: IColumn<ISamplePrompts>[] = [
    {
      title: "No.",
      render: (text, item, index) => {
        const formattedId = (Number(index) + 1).toString().padStart(2, "0");
        return <p className="font-primary">{formattedId}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !text-[14px] w-[5%]",
    },
    {
      title: "Sample Prompt",
      dataIndex: "prompt",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{text as string}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "",
      dataIndex: "uuid",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <Button
              onClick={() => {
                if (item) {
                  handleOpenConfirmDeleteSamplePromp(item.uuid);
                }
              }}
            >
              <DeleteOutlineIcon />
            </Button>
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px] w-[100px]",
    },
  ];
  return (
    <div className="w-full flex flex-col mt-6">
      <Button
        className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px] ml-auto"
        onClick={() => setIsOpenAddSampleModal(true)}
      >
        Add Prompt
      </Button>
      <Table
        columns={columns}
        data={data}
        displayIndexNumber={false}
        textNoDataSearch="No admin account found for this search"
        loading={isLoading}
        isDisplayHeaderCenter={true}
        customDisplayData="flex flex-row items-center justify-center"
        showPagination={false}
        customClassForWrapper="max-h-[245px] overflow-y-auto"
        customNoData="!py-[40px]"
        selectedRow={1} // data is not have id
        hoveredRow={1} // data is not have id
      />
      <AddSampleModal
        isOpen={isOpenAddSampleModal}
        onClose={() => setIsOpenAddSampleModal(false)}
        onConfirm={onConfirmAddSample}
        isLoading={false}
      />
    </div>
  );
};

export default SampleTable;
