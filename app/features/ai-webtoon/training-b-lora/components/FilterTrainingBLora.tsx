import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import PlusIconWhite from "@/app/components/icons/PlusIconWhite";
import SearchIcon2 from "@/app/components/icons/SearchIcon2";
import { useRouter } from "next/router";
import { ISearchParamsTrainingBLora } from "../hooks/useTrainCharacterTrainingBLora";
import { STATUS_OPTIONS } from "@/app/constants/constant";

interface FilterTrainingBLoraProps {
  searchParams: ISearchParamsTrainingBLora;
  setSearchParams: React.Dispatch<React.SetStateAction<ISearchParamsTrainingBLora>>;
}

const FilterTrainingBLora = ({ searchParams, setSearchParams }: FilterTrainingBLoraProps) => {
  const router = useRouter();

  const handleSearch = () => {
    const trimmedKeyword = searchParams.keyword.trim();
    setSearchParams((prev) => ({
      ...prev,
      keyword: trimmedKeyword,
    }));
  };

  return (
    <div className="flex items-center gap-4 ">
      <div className="flex items-center gap-2">
        <p className="text-[14px] font-bold">Status</p>
        <SelectBox
          defaultValue={searchParams.status}
          onChange={(value: string | number) =>
            setSearchParams((prev) => ({
              ...prev,
              status: String(value),
            }))
          }
          options={STATUS_OPTIONS}
          customClassName="!w-[150px] !border-[1px]"
        />
      </div>

      <div className="relative ">
        <Input
          value={searchParams.keyword}
          onChange={(e) =>
            setSearchParams((prev) => ({
              ...prev,
              keyword: e.target.value,
            }))
          }
          placeholder="Name"
          className="px-3 py-[6px] pl-9 border rounded-lg w-[170px] h-[40px]"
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
      <Button
        className="btn btn-primary rounded-lg  px-3 py-[10px] h-[40px]"
        onClick={handleSearch}
      >
        Search
      </Button>

      <Button
        className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px]"
        onClick={() => router.push("/ai-management/training-b-lora/character")}
      >
        <PlusIconWhite className="w-[14px] h-[14px] mr-1" />
        <div className="text-sm">Add Style</div>
      </Button>
    </div>
  );
};

export default FilterTrainingBLora;
