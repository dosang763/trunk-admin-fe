import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import CustomTable, { CustomTableColumnDef } from "../commons/CustomTable";
import DatePicker from "../commons/DatePicker";

export interface IDetailContentStatsModalProps {
  container: HTMLElement;
  propsState: {
    contentId: number;
  };
}

const DetailContentStatsModal = ({ container, propsState }: IDetailContentStatsModalProps) => {
  console.log(propsState.contentId);

  const STATS_COLUMNS: CustomTableColumnDef<any>[] = [
    {
      field: "id",
      headerName: "Episode",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Episode Title",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Author",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Free/Paid",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Non-User Viewing",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Episodes Read",
      bodyAlign: "right",
    },
    {
      field: "id",
      headerName: "Reading Rentention Rate",
      bodyAlign: "right",
    },
  ];

  // useEffect(() => {
  //   dispatch(
  //     detailBasicInfoAsyncActions.fetchUserPartnerHistoryList({
  //       ...userPartnerHistoryFilter,
  //       userId: Number(userId),
  //     })
  //   );
  // }, [dispatch, userId, userPartnerHistoryFilter.page, userPartnerHistoryFilter.limit]);

  return (
    <Modal
      container={container}
      className="max-h-[690px] max-w-[930px] w-full overflow-auto scrollbar-thin flex flex-col h-max pb-7 px-9 mt-3"
    >
      <div className="w-modal text-[28px] text-[#171717] leading-[40px] font-bold">
        Detailed Contents Stats
      </div>
      <div className="flex items-center mt-6">
        <div>Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          // handleChangeDate={handleChangeFilter}
          // handleBlurDate={handleChangeFilter}
          // from={filters.startDate}
          // to={filters.endDate}
          customClass="justify-start"
          noValidateToCurrent={true}
          hadBothMonthAndDate={true}
          arrowForDate={true}
        />
        <Button className="btn-primary font-input px-3 py-[10px] rounded-lg">Search</Button>
      </div>
      <div className="col-span-1 border-t mt-6 text-base w-full">
        <CustomTable columns={STATS_COLUMNS} rows={[{ id: "1" }, { id: "2" }]} />
      </div>
    </Modal>
  );
};

export default DetailContentStatsModal;
