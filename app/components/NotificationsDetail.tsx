import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";

import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
} from "../features/customerService/notificationsSlice";
import { convertToHTML } from "../utils/format";
import LoadingIcon from "./icons/LoadingIcon";
import { NOTIFICATION_TYPE } from "../constants/constant";

const NotificationsDetail = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { id, type } = router.query;
  const { notificationsDetail, bodyDetail, filters } = useAppSelector(
    (state) => state.adminNotifications,
  );

  const handleGetData = useCallback(() => {
    if (id) {
      const params = {
        id: +id,
      };
      dispatch(adminNotificationsAsyncActions.fetchNotificationsDetail(params));
    }
  }, [id, dispatch]);

  const handleReply = useCallback(() => {
    router.push(
      `/customer-service/notifications/${
        router.query.type === NOTIFICATION_TYPE.INDIVIDUAL ? "individual-" : ""
      }registration?id=${id}`,
    );
  }, [router, id]);

  const handleCancel = useCallback(() => {
    dispatch(adminNotificationsActions.setCurrentType(type ? (type as string) : "all_user"));
    dispatch(
      adminNotificationsActions.handleChangeFilter({
        type: type ? (type as string) : "all_user",
      }),
    );
    router.push("/customer-service/notifications");
    dispatch(adminNotificationsActions.resetBodyDetail());
  }, [router, dispatch, type]);

  useEffect(() => {
    handleGetData();
  }, [id]);

  return (
    <div className="h-full pb-7">
      <div className="h-full pb-7 px-9 mt-3">
        <div className="flex flex-row items-center justify-between mb-4">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
            Admin {">"} Customer Service {">"} Notifications {">"} Detail
          </div>
        </div>
        {notificationsDetail.id === -1 ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-[34px] h-[37px] animate-spin ">
              <LoadingIcon />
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
                  {notificationsDetail.views}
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
                  dangerouslySetInnerHTML={convertToHTML(bodyDetail.description)}
                ></div>
                {/* <textarea
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                                handleChangeOptions(e.target.value, "description")
                            }
                            defaultValue={bodyDetail.description}
                            rows={17}
                            className="px-3 py-5 border-0 mb-[-5px] w-full"
                        ></textarea> */}
              </div>
            </div>
            <div className="flex gap-3 mt-3 justify-center">
              {}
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
