import Cookies from "js-cookie";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { CharacterService } from "../API/CharacterService";
import { Character, IStatistics, TypeTraining } from "../API/CharacterService.type";
import { PAGE_LIMIT_ADMIN_COMPANY } from "../constants/constant";
import { useAppSelector } from "../hooks/common";
import SelectBox, { TOption } from "./bases/SelectBox";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import Table, { IColumn } from "./commons/Table";

const TrainingStatisticsList = () => {
  const router = useRouter();
  const { query } = router;

  const { user } = useAppSelector((state) => state.auth);
  const savedSize = user ? Cookies.get(`perPageStatisticsSDXL_${user.id}`) : null;

  const { statisticId } = router.query;

  const [loading, setLoading] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    page: Number(query.page) || 1,
    size: Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY,
    total: 0,
  });
  const [limitPage, setLimitPage] = useState(Number(savedSize) || PAGE_LIMIT_ADMIN_COMPANY);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectCharacter, setSelectCharacter] = useState<number | null>(null);
  const [characterOptions, setCharacterOptions] = useState<TOption[]>([]);
  const [dataStatistic, setDataStatistic] = useState<IStatistics[]>([]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "cancel":
        return { label: "Cancel", style: "bg-[#2E2E2E]" };
      case "done":
        return { label: "Done", style: "bg-[#65a30d]" };
      case "in_progress":
        return { label: "In progress", style: "bg-[#1870C0]" };
      default:
        return {};
    }
  };

  const columns: IColumn<IStatistics>[] = [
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
      title: "Trained Images",
      dataIndex: "countImage",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{text as string}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Start Date",
      dataIndex: "createdAt",
      render: (text, item) => {
        if (!item?.createdAt) return "-";
        const date = item?.createdAt;
        return <p className="text-[14px]">{moment(date).format("MM/DD/YYYY hh:mm A")}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      render: (text, item) => {
        if (!item?.endDate) return "-";
        const date = item?.endDate;
        return <p className="text-[14px]">{moment(date).format("MM/DD/YYYY hh:mm A")}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Loss",
      dataIndex: "loss",
      render: (text: any, item) => {
        const roundedLoss = text ? `${Number(text).toFixed(2)}%` : "-";
        return <p className="text-[14px]">{roundedLoss}</p>;
      },
      customClassTd: "!py-[5px] h-[42px]",
    },

    {
      title: "Status",
      dataIndex: "status",
      render: (text) => {
        const { label, style } = getStatusStyle(String(text));
        return (
          <div className={`p-1 text-white rounded-lg w-[133px] text-center text-[14px] ${style}`}>
            {label}
          </div>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
    {
      title: "Details",
      dataIndex: "url",
      render: (text, item) => {
        if (item?.url === null) return "-";
        return (
          <a
            href={String(text)}
            target="_blank"
            rel="noreferrer"
            className="text-[#3351E7] underline cursor-pointer"
          >
            Link
          </a>
        );
      },
      customClassTd: "!py-[5px] h-[42px]",
    },
  ];

  // call api get list character
  const fetchAllCharacters = useCallback(async () => {
    try {
      setLoading(true);
      const res = await CharacterService.getAllCharacter(TypeTraining.SDXL);
      const data = res;
      const originalOptions: TOption[] = data.data.data.map((char: Character) => ({
        label: char.name,
        value: char.id,
      }));

      const lastCharacterId =
        originalOptions.length > 0
          ? Number(originalOptions[originalOptions.length - 1].value)
          : null;

      const sortedOptions = [...originalOptions].sort((a, b) => a.label.localeCompare(b.label));
      setCharacterOptions(sortedOptions);

      if (statisticId) {
        const foundCharacter = data.data.data.find(
          (char: Character) => char.id === Number(statisticId)
        );

        if (foundCharacter) {
          setSelectCharacter(foundCharacter.id);
        }
      } else {
        setSelectCharacter(lastCharacterId);
      }
    } catch (error: any) {
      console.error("Error fetching character list:", error);
    } finally {
      setLoading(false);
    }
  }, [statisticId]);

  const handleGenderChange = (value: string | number) => {
    const characterId = Number(value); // Ensure the value is converted to a number
    setSelectCharacter(characterId); // Set the selected character's ID
  };
  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page: currentPage,
        limit: limitPage,
        aiWebtoonCharacterId: selectCharacter,
      };
      const res = await CharacterService.getStatistics(params);
      if (res.data) {
        const data = res.data.data.data;
        setDataStatistic(data);
        setFilters((prev) => ({
          ...prev,
          total: res.data.data.total,
        }));
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, limitPage, selectCharacter]);

  const fetchStatisticsInterval = useCallback(async () => {
    try {
      const params = {
        page: currentPage,
        limit: limitPage,
        aiWebtoonCharacterId: selectCharacter,
      };
      const res = await CharacterService.getStatistics(params);
      if (res.data) {
        const data = res.data.data.data;
        setDataStatistic(data);
        setFilters((prev) => ({
          ...prev,
          total: res.data.data.total,
        }));
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    }
  }, [currentPage, selectCharacter, limitPage]);

  useEffect(() => {
    fetchAllCharacters();
  }, [fetchAllCharacters]);

  const handleChangePage = useCallback(
    (page: number) => {
      if (!user) return;

      setCurrentPage(page);
      if (page > 1) {
        router.push(`/ai-management/training-sdxl/statistics?page=${page}&size=${limitPage}`);
      } else {
        router.replace("/ai-management/training-sdxl/statistics");
      }
      setFilters((prevFilter) => ({
        ...prevFilter,
        page,
      }));
    },
    [router, limitPage, user]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      if (!user) return;
      setLimitPage(size);
      setCurrentPage(page);
      Cookies.set(`perPageStatistics_${user.id}`, String(size));
      if (size !== PAGE_LIMIT_ADMIN_COMPANY) {
        router.push(`/ai-management/training-sdxl/statistics?size=${size}`);
      } else {
        router.replace("/ai-management/training-sdxl/statistics");
      }
      setFilters((prevFilter) => ({
        ...prevFilter,
        size,
        page,
      }));
    },
    [user, router]
  );

  useEffect(() => {
    setCurrentPage(query.page ? Number(query.page) : 1);
  }, [query.page]);

  useEffect(() => {
    if (!user) return;

    // Read values from user-specific cookies when component initializes
    const savedSize = Cookies.get(`perPageStatisticsSDXL_${user.id}`);
    if (savedSize) {
      setLimitPage(Number(savedSize));
      setFilters((prevFilters) => ({
        ...prevFilters,
        size: Number(savedSize),
        page: Number(query.page),
      }));
    } else {
      setLimitPage(PAGE_LIMIT_ADMIN_COMPANY);
      setFilters((prevFilters) => ({
        ...prevFilters,
        size: PAGE_LIMIT_ADMIN_COMPANY,
      }));
    }
  }, [query.page, user]);

  useEffect(() => {
    if (selectCharacter) {
      fetchStatistics();
    }
  }, [selectCharacter, fetchStatistics]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchStatisticsInterval();
    }, 3000);

    return () => clearInterval(intervalId);
  }, [fetchStatisticsInterval]);

  return (
    <>
      <PageHeaderWithoutState
        tab={"statistics"}
        onSetTab={(tab) => {
          router.push(`/ai-management/training-sdxl/${tab}`);
        }}
        tabOptions={[
          { label: "Training", value: "" },
          { label: "Training Statistics", value: "statistics" },
          { label: "Testing", value: "testing" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Training
          </div>
        }
      />
      <div className="h-full pb-7 px-9">
        <div className="mt-[30px]">
          <label className="block text-[16px] font-bold text-gray-700 mb-2">Choose Character</label>
          <SelectBox
            options={characterOptions}
            defaultValue={selectCharacter || 0}
            onChange={handleGenderChange}
            customClassName="w-[240px] !border-[1px]"
            placeholder="Select Character"
            customLabel="overflow-hidden whitespace-nowrap  text-ellipsis"
          />

          <Table
            columns={columns}
            data={dataStatistic}
            displayIndexNumber={false}
            textNoDataSearch="No statistics found for this search"
            handleChangePage={handleChangePage}
            filter={filters}
            handleChangeItemPerPage={handleChangeItemPerPage}
            loading={loading}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
          />
        </div>
      </div>
    </>
  );
};

export default TrainingStatisticsList;
