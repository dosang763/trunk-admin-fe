import { useAppDispatch } from "@/app/hooks/common";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import useNotifications from "../useNotifications";
import { adminNotificationsActions, TCurrentType } from "../notificationsSlice";
import { NOTIFICATION_TYPE } from "@/app/constants/constant";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import { Button } from "@/app/components/bases/Button";
import { convertToHTML } from "@/app/utils/format";

const NotificationsDetail = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { id, type } = router.query;
  const {
    loading,
    notificationsDetail,
    onChangeHeaderTab,
    fetchSystemNotificationsDetail,
    fetchIndividualNotificationsDetail,
  } = useNotifications();

  const handleReply = useCallback(() => {
    router.push(
      `/customer-service/notifications/${
        router.query.type === NOTIFICATION_TYPE.INDIVIDUAL ? "individual-" : ""
      }registration?id=${id}`
    );
  }, [router, id]);

  const handleCancel = useCallback(() => {
    dispatch(
      adminNotificationsActions.setCurrentType(
        type ? (type as TCurrentType) : NOTIFICATION_TYPE.ALL
      )
    );
    onChangeHeaderTab(type ? (type as TCurrentType) : NOTIFICATION_TYPE.ALL);
    router.push("/customer-service/notifications");
    dispatch(adminNotificationsActions.resetBodyDetail());
    dispatch(adminNotificationsActions.resetNotificationsDetail());
  }, [router, dispatch, type]);

  useEffect(() => {
    if (id) {
      if (type === NOTIFICATION_TYPE.INDIVIDUAL) {
        fetchIndividualNotificationsDetail(+id);
      } else {
        fetchSystemNotificationsDetail(+id);
      }
    }
    return () => {
      // Reset state when component unmounts
      dispatch(adminNotificationsActions.resetNotificationsDetail());
    };
  }, [id, type, fetchSystemNotificationsDetail, fetchIndividualNotificationsDetail, dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="h-full pb-7 px-9 mt-3">
        <div className="flex flex-row items-center justify-between mb-4">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
            Admin {">"} Customer Service {">"} Notifications {">"} Detail
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-[34px] h-[37px] animate-spin ">
              <LoadingIcon className="w-full h-full" />
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-row items-center justify-between mb-4">
              <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline">
                Announcement
              </h3>
            </div>
            <div>
              <div className="mb-2 font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                View Details
              </div>
              <div className="flex">
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                  Name
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                  {notificationsDetail.name}
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                  Registered Date
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                  {(notificationsDetail.createdAt &&
                    moment(String(notificationsDetail.createdAt)).format("YYYY-MM-DD HH:mm:ss")) ||
                    "-"}
                </div>
              </div>
              <div className="flex">
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                  Status
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                  {notificationsDetail.status}
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                  Views
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                  {notificationsDetail.viewCount}
                </div>
              </div>
              <div className="flex">
                <div className="px-3 py-5 flex justify-center items-center border border-solid border-[#1717171a] text-center w-[15%]">
                  Title
                </div>
                <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1 flex gap-3 items-center justify-center">
                  {notificationsDetail.title}
                </div>
              </div>
              <div className="border border-solid border-[#1717171a] text-center flex-1">
                <div
                  className="ck-content min-h-[50vh] text-left p-3"
                  dangerouslySetInnerHTML={convertToHTML(notificationsDetail.content)}
                ></div>
              </div>
            </div>
            <div className="flex gap-3 mt-3 justify-center">
              <Button onClick={handleReply} className="btn btn-secondary btn-md">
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

export default NotificationsDetail;
