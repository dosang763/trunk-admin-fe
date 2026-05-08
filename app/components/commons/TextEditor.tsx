import { CKEditor } from "@ckeditor/ckeditor5-react";
import Editor from "../../../ckeditor5/build/ckeditor";

interface Props {
  onChange: (data: string) => void;
  onReady?: (editor: any) => void;
  customConfig?: any;
  value?: string;
}

const TextEditor = ({ customConfig, onChange, onReady, value }: Props) => {
  const config = customConfig
    ? customConfig
    : {
        fontSize: {
          options: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32],
          supportAllValues: true,
        },
        simpleUpload: {
          uploadUrl: `${process.env.NEXT_PUBLIC_API_URL}/file/images/common`,
          withCredentials: true,
          headers: {
            "X-CSRF-TOKEN": "CSRF-Token",
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        },
      };

  return (
    <>
      <CKEditor
        editor={Editor as any}
        config={config}
        data={value}
        onReady={(editor) => onReady && onReady(editor)}
        onChange={(_, editor) => {
          onChange((editor as any).getData());
        }}
        onFocus={(_, editor) => {
          onChange((editor as any).getData());
        }}
      />
    </>
  );
};

export default TextEditor;
