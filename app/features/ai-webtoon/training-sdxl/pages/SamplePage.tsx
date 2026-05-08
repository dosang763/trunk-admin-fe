import { Button } from "@/app/components/bases/Button";
import ConfigurationSection from "@/app/components/commons/ConfigurationSection";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import classNames from "classnames";
import router from "next/router";
import DetailPanelSample from "../components/DetailPanelSample";
import { useSamplePage } from "../hooks/useSamplePage";

const SamplePage: React.FC = () => {
  const {
    sampleDetails,
    loading,
    isApplying,
    confirmApplySample,
    isReadyToApply,
    isSyncing,
    idApplying,
  } = useSamplePage();

  return (
    <div className="h-full pb-7 px-9">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
        Admin {">"} AI Webtoon {">"} Training {">"} Sample detail
      </div>

      <div className="mt-24 max-h-[calc(100vh-300px)] overflow-y-auto relative">
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : sampleDetails.length > 0 ? (
          sampleDetails?.map((item, index) => {
            const isDisabledApply =
              item.isApplied || !item.modelUrl || isApplying || !isReadyToApply;
            const getButtonLabel = () => {
              if (item.isApplied && !isSyncing) return "Applied";
              if (item.isApplied && isSyncing) return "Syncing...";
              if (item.id === idApplying && isApplying) return "Applying...";
              return "Apply";
            };
            return (
              <ConfigurationSection
                key={item.id}
                title={`${index + 1}) Epoch ${item.epoch}`}
                isLoading={loading}
                isButtonUpdate={false}
                showBtnDropdown={true}
                btnRigntCutomerNode={
                  <Button
                    className={classNames(
                      "btn btn-mono px-3 py-[10px] rounded-lg max-h-[40px] w-[120px] !border-[1px] text-[#000]",
                      {
                        "!bg-[#DBFAEA] !opacity-100": item.isApplied,
                      }
                    )}
                    disabled={isDisabledApply}
                    onClick={() => confirmApplySample(item.id)}
                  >
                    {getButtonLabel()}
                  </Button>
                }
                contentProps={{
                  className: "bg-none",
                }}
              >
                <div className="py-11 border-t border-t-[#171717]/[10%]">
                  <DetailPanelSample data={item.samples || []} isLoading={loading} />
                </div>
              </ConfigurationSection>
            );
          })
        ) : (
          <div className="flex flex-col justify-center items-center w-full mt-10">
            <FolderIcon className="w-[129px]" />
            <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
          </div>
        )}
      </div>
      <Button
        className="btn btn-primary px-3 py-[10px] rounded-lg  w-[120px] text-[14px] m-auto mt-10"
        onClick={() => {
          router.push("/ai-management/training-sdxl");
        }}
      >
        Go Back
      </Button>
    </div>
  );
};

export default SamplePage;
