import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { useAppDispatch } from "../../../../hooks/common";
import { Button } from "../../../../components/bases/Button";
import { convertToHTML } from "../../../../utils/format";
import LoadingIcon from "../../../../components/icons/LoadingIcon";
import useFAQ from "../useFAQ";

const FaqDetailComponent = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { id } = router.query;
  const { faqDetail, fetchFaqDetail } = useFAQ();

  const handleEdit = useCallback(() => {
    router.push(`/customer-service/faq/registration?id=${id}`);
  }, [router, id]);

  const handleCancel = useCallback(() => {
    router.push("/customer-service/faq");
  }, [router, dispatch]);

  useEffect(() => {
    if (id) fetchFaqDetail({ id: Number(id) });
  }, [id, fetchFaqDetail]);

  return (
    <div className="h-full pb-7">
      <div className="h-full pb-7 px-9 mt-3">
        <div className="flex flex-row items-center justify-between mb-4">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
            Admin {">"} Customer Service {">"} FAQ {">"} Detail
          </div>
        </div>
        {!faqDetail ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-[34px] h-[37px] animate-spin ">
              <LoadingIcon />
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-row items-center justify-between mb-4">
              <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline">FAQ</h3>
            </div>
            <div>
              <div className="relative gap-6 flex flex-row pl-6 mb-6">
                <div className="active-route" />
                <p className="font-medium text-[#171717]/90 w-full text-[14px]">View details</p>
              </div>

              <div className="flex w-full">
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[30%] font-semibold">
                  Name
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[70%]">
                  {faqDetail.admin.username}
                </div>
              </div>

              <div className="flex w-full">
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[30%] font-semibold">
                  Title
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[70%]">
                  {faqDetail.title}
                </div>
              </div>

              <div className="flex w-full">
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[30%] font-semibold">
                  Category
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[70%]">
                  {faqDetail?.category?.title || "-"}
                </div>
              </div>

              <div className="flex w-full">
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[30%] font-semibold">
                  Status
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[70%]">
                  {faqDetail.status === "inactive" ? "Inactive" : "Active"}
                </div>
              </div>

              <div className="border border-solid border-[#1717171a] text-center flex-1">
                <div
                  className="ck-content min-h-[50vh] text-left p-3"
                  dangerouslySetInnerHTML={convertToHTML(faqDetail.content)}
                ></div>
              </div>
            </div>
            <div className="flex gap-3 mt-3 justify-center">
              <Button onClick={handleEdit} className="btn btn-secondary btn-md">
                Edit
              </Button>
              <Button
                onClick={handleCancel}
                className="btn-primary font-input px-3 py-[10px] rounded-lg"
              >
                List
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FaqDetailComponent;
