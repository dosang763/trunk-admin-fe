import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import SearchIcon2 from "@/app/components/icons/SearchIcon2";
import _ from "lodash";
import moment from "moment";
import { useRouter } from "next/router";
import { useEffect, useMemo } from "react";
import { CLASSIFICATIONS } from "../pages/LetteringUploadPage";
import { GenreInfo } from "@/app/features/content/genre/genreType";

interface FilterLetteringProps {
  languages: GenreInfo[];
  letteringTypes: GenreInfo[];
  searchParams: {
    name: string;
    classification: string;
    aiLetteringLanguageId: string;
    aiLetteringTypeId: string;
    startTime: string;
    endTime: string;
  };
  setSearchParams: React.Dispatch<
    React.SetStateAction<{
      name: string;
      classification: string;
      aiLetteringLanguageId: string;
      aiLetteringTypeId: string;
      startTime: string;
      endTime: string;
    }>
  >;
}

const FilterLettering = ({
  searchParams,
  setSearchParams,
  languages,
  letteringTypes,
}: FilterLetteringProps) => {
  const router = useRouter();

  const letteringTypesWithAll = useMemo(() => {
    return [
      {
        title: "All",
        id: "1",
      },
      ...letteringTypes,
    ];
  }, [letteringTypes]);

  useEffect(() => {
    const allItem = _.find(languages, { title: "All" });
    setSearchParams((prev) => ({
      ...prev,
      aiLetteringLanguageId: allItem?.id?.toString() || "",
    }));
  }, [languages, setSearchParams]);

  const fromDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: searchParams.endTime ? moment(searchParams.endTime).valueOf() : moment().valueOf(),
      maxDate: searchParams.endTime
        ? moment(searchParams.endTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [searchParams.endTime]);

  const toDatePicker = useMemo(() => {
    return {
      minValue: moment(searchParams.startTime).valueOf(),
      minDate: moment(searchParams.startTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [searchParams.startTime]);

  const handleSearch = () => {
    const trimmedKeyword = searchParams.name.trim();
    setSearchParams((prev) => ({
      ...prev,
      name: trimmedKeyword,
    }));
  };

  return (
    <div className="flex items-start gap-3 ">
      <div className="relative flex flex-wrap justify-end items-center gap-2 ml-[10px]">
        <div className="text-[14px] text-[#171717]/90 bg-[#FFFBFB] w-[170px] h-10 rounded-xl flex items-center justify-center">
          Creation Date
        </div>
        <input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px] !border-[1px]"
          value={searchParams.startTime || ""}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) =>
            setSearchParams((prev) => ({
              ...prev,
              startTime: e.target.value,
            }))
          }
          placeholder="From"
        />
        <input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px] !border-[1px]"
          value={searchParams.endTime || ""}
          min={toDatePicker.minDate}
          max={toDatePicker.maxDate}
          onChange={(e) =>
            setSearchParams((prev) => ({
              ...prev,
              endTime: e.target.value,
            }))
          }
          placeholder="To"
        />
        <SelectBox
          options={letteringTypesWithAll.map((item) => ({
            label: item.title,
            value: item.id,
          }))}
          placeholder="Type"
          onChange={(value: string | number) =>
            setSearchParams((prev) => ({
              ...prev,
              aiLetteringTypeId: value.toString(),
            }))
          }
          defaultValue={Number(searchParams.aiLetteringTypeId)}
          customClassName="text-[14px] !w-[150px] !border-[1px]"
        />
        <SelectBox
          options={CLASSIFICATIONS.map((item) => ({
            label: item.name,
            value: item.value,
          }))}
          placeholder="Classification"
          onChange={(value: string | number) =>
            setSearchParams((prev) => ({
              ...prev,
              classification: value.toString(),
            }))
          }
          defaultValue={searchParams.classification}
          customClassName="text-[14px] !w-[150px] !border-[1px]"
        />
        <SelectBox
          options={languages.map((item) => ({
            label: item.title,
            value: item.id,
          }))}
          defaultValue={Number(searchParams.aiLetteringLanguageId)}
          placeholder="Language"
          onChange={(value: string | number) =>
            setSearchParams((prev) => ({
              ...prev,
              aiLetteringLanguageId: value.toString(),
            }))
          }
          customClassName="text-[14px] !w-[150px] !border-[1px]"
        />
        <div className="flex gap-2">
          <div className="relative w-[150px]">
            <Input
              type="text"
              value={searchParams.name}
              placeholder="Name"
              onChange={(e) =>
                setSearchParams((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              className="px-3 py-[6px] pl-9 border rounded-lg w-full h-[40px]"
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

          <Button onClick={handleSearch} className="btn btn-primary px-4 rounded-lg h-[40px]">
            Search
          </Button>
        </div>

        <Button
          className="btn btn-primary px-3 py-[10px] rounded-lg"
          onClick={() => router.push("/ai-management/lettering/upload")}
        >
          <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
          <div className="text-sm">Upload</div>
        </Button>
        <Button
          className="btn btn-primary px-3 py-[10px] rounded-lg"
          onClick={() => router.push("/ai-management/lettering/add-manager")}
        >
          <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
          <div className="text-sm">Add Manager</div>
        </Button>
      </div>
    </div>
  );
};

export default FilterLettering;
