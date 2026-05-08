import { useCallback, useEffect } from "react";
import { useRouter } from "next/router";
import { formatDate } from "@/app/utils/formatDate";
import { useProfileUser } from "@/app/hooks/useProfileUser";
import { convertToHTML } from "@/app/utils/format";
import { Button } from "@/app/components/bases/Button";
import useLegal from "../../legal/useLegal";

const TermOfUseDetailsComponent = () => {
  const router = useRouter();
  const user = useProfileUser();
  const { fetchLegalDetailById, legalDetail } = useLegal();
  const { termId } = router.query;

  const handleClickEdit = useCallback(() => {
    router.push(`/customer-service/term-of-use/edit?termId=${termId}`);
  }, [router, termId]);

  const handleClickList = useCallback(() => {
    router.push("/customer-service/term-of-use");
  }, [router]);

  useEffect(() => {
    (async () => {
      if (termId) {
        const params = { id: +termId };
        fetchLegalDetailById(params);
      }
    })();
  }, [termId]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Customer Service {">"} Term of Use {">"} Detail
      </div>
      <>
        <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
          <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Announcement</p>
          <div className="relative gap-6 flex flex-row pl-6">
            <div className="active-route" />
            <p className="font-medium text-[#171717]/90 w-full text-[14px]">View Details</p>
          </div>
        </div>
        <div className="col-span-1 border-t">
          <div className="flex">
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
              Name
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
              {user?.username}
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
              Registered Date
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
              {(legalDetail?.createdAt &&
                formatDate(String(legalDetail?.createdAt), "YYYY-MM-DD HH:mm:ss")) ||
                "-"}
            </div>
          </div>
          <div className="flex">
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
              Status
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
              {legalDetail?.status}
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
              Unique Identifier Name
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
              {legalDetail?.name}
            </div>
          </div>
          <div className="flex">
            <div className="px-3 py-5 flex justify-center items-center border border-solid border-[#1717171a] text-center w-[15%]">
              Title
            </div>
            <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1 flex gap-3 items-center justify-center">
              {legalDetail?.title}
            </div>
          </div>
          <div className="border border-solid border-[#1717171a] text-center flex-1">
            <div
              className="ck-content min-h-[50vh] text-left p-3"
              dangerouslySetInnerHTML={convertToHTML(legalDetail?.content || "")}
            />
          </div>
          <div className="flex gap-3 mt-3 justify-center">
            <Button onClick={handleClickEdit} className="btn btn-secondary btn-md">
              Edit
            </Button>
            <Button
              onClick={handleClickList}
              className="btn-primary font-input px-3 py-[10px] rounded-lg"
            >
              List
            </Button>
          </div>
        </div>
      </>
    </div>
  );
};

export default TermOfUseDetailsComponent;
