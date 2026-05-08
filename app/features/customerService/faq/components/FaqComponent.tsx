import Table, { IColumn } from "@/app/components/commons/Table";
import { useAppDispatch } from "@/app/hooks/common";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { modalSliceActions } from "../../../modal/modal";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { IFaq } from "../faq.type";
import { faqActions } from "../faqSlice";
import useFAQ from "../useFAQ";
import SearchFilter from "./SearchFilter";
const FAQComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    listFaq,
    bDeleting,
    loading,
    filters,
    fetchFaqList,
    updateFilters,
    deleteMultiFaq,
    setIsLoading,
  } = useFAQ();
  const [faqToDelete, setFaqToDelete] = useState<number[]>([]);
  const handleChecked = useCallback(
    (listChecked: boolean[]) => {
      const listIdActive: number[] = [];
      listChecked.map((item, index) => {
        if (item) {
          listIdActive.push(listFaq[index].id);
        }
        return;
      });
      setFaqToDelete(listIdActive);
    },
    [listFaq]
  );

  const column: IColumn<IFaq>[] = [
    {
      title: "Category",
      dataIndex: "id",
      sortable: false,
      render: (_, item) => {
        return item?.category?.title || "-";
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      sortable: false,
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        return (
          <pre
            className="font-primary text-center cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[25vw] text-sky-600"
            title={text?.toString()}
            onClick={() => {
              router.push(`/customer-service/faq/detail?id=${item?.id}`);
            }}
          >
            {text as string}
          </pre>
        );
      },
    },
    {
      title: "Name",
      dataIndex: "id",
      sortable: false,
      render: (_, items) => {
        return <pre className="font-primary text-center">{items?.admin.username}</pre>;
      },
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      render: (text) => {
        return (
          <pre className="font-primary text-center">
            {moment(String(text)).format("YYYY-MM-DD HH:mm:ss")}
          </pre>
        );
      },
    },
    {
      title: "Views",
      dataIndex: "viewCount",
      sortable: false,
      render: (text) => {
        return <pre className="font-primary text-center">{text as string}</pre>;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      sortable: false,
      render: (text) => {
        return <pre className="font-primary text-center capitalize">{text as string}</pre>;
      },
    },
  ];

  const handleDeleteFaq = useCallback(async () => {
    setIsLoading(true);
    await deleteMultiFaq({ ids: faqToDelete });
    await fetchFaqList();
    setIsLoading(false);
  }, [dispatch, faqToDelete]);

  const handleBtnClick = useCallback(
    (key: string) => {
      switch (key) {
        case "New post":
          router.push("/customer-service/faq/registration");
          break;

        case "Delete":
          if (faqToDelete && faqToDelete.length > 0) {
            dispatch(
              modalSliceActions.addToQueue({
                type: "popup/confirm",
                content: "Are you sure you want to delete this record?",
                confirmText: "Delete",
                onActionHandler: () => handleDeleteFaq(),
                customClassnameContent: "font-bold text-[#171717]",
              })
            );
          }
          break;
      }
    },
    [router, dispatch, handleDeleteFaq, faqToDelete]
  );

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        })
      );
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(faqActions.resetDeleting());
  }, [dispatch, bDeleting]);

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      localStorage.setItem("faqPageSize", size.toString());
      dispatch(faqActions.setFilter({ ...filters, page, limit: size }));
    },
    [dispatch, filters]
  );
  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(faqActions.setFilter({ ...filters, page }));
    },
    [dispatch, filters]
  );
  useEffect(() => {
    const savedPageSize = localStorage.getItem("faqPageSize");
    if (savedPageSize) {
      updateFilters({ limit: Number(savedPageSize) });
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    fetchFaqList()
      .unwrap()
      .finally(() => setIsLoading(false));
  }, [filters]);

  useEffect(() => {
    return () => {
      dispatch(faqActions.resetState());
    };
  }, [dispatch]);

  return (
    <div className="flex flex-col gap-5 h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 border-b pb-3">
        Admin {">"} Customer Service {">"} FAQ
      </div>
      <SearchFilter />

      <div className="row-span-2 border-t pt-4">
        <Table
          displayTotal
          displayCheckbox
          // displayIndexNumberWithoutFilter={false}
          isRevertIndexNumber={true}
          columns={column}
          data={listFaq}
          displayIndexNumber={true}
          handleChangePage={handleChangePage}
          filter={{ ...filters, size: filters.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          isDisplayHeaderCenter
          handleChecked={handleChecked}
          listBtnCheckbox={["New post", "Delete"]}
          handleClickBtnCheckbox={handleBtnClick}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default FAQComponent;
