import GridTable, { IGridColumn } from "../../commons/GridTable";

type Item = {
  date: string;
  access_type: string;
  devices_type: string;
  content_type: string;
  title: string;
  episode: string;
  paid: string;
  story_author: string;
  lllustrator: string;
  language: string;
  ip: string;
};

const UsageHistory = () => {
  const columns: IGridColumn<Item>[] = [
    {
      title: "Date",
      dataIndex: "date",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Access Type",
      dataIndex: "access_type",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Devices Type",
      dataIndex: "devices_type",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Content Type",
      dataIndex: "content_type",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Episode",
      dataIndex: "episode",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Paid/Free",
      dataIndex: "paid",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Story Author",
      dataIndex: "story_author",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Illustrator",
      dataIndex: "lllustrator",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "Language",
      dataIndex: "language",
      render: (text) => {
        return <>{text}</>;
      },
    },
    {
      title: "IP",
      dataIndex: "ip",
      render: (text) => {
        return <>{text}</>;
      },
    },
  ];

  const data: Item[] = [
    {
      date: "2025-06-02T10:00:22.000Z",
      access_type: "Character",
      devices_type: "Mobile",
      content_type: "Character",
      title: "Character",
      episode: "1",
      paid: "Paid",
      story_author: "Story Author",
      lllustrator: "Illustrator",
      language: "en",
      ip: "127.0.0.1",
    },
  ];
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-row items-center justify-between">
        <div className="font-bold text-[#171717]/90 w-full text-[17px]">
          Usage Historyㅣ Total Usage Count : 3
        </div>
        <div className="shrink-0 hover:underline hover:cursor-pointer hover:font-semibold">
          [View All]
        </div>
      </div>
      <div className="w-full text-[#171717]/50 mt-1.5">
        <GridTable columns={columns} data={data} />
      </div>
    </div>
  );
};

export default UsageHistory;
