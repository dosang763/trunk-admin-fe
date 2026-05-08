import React, { useEffect, useRef, useState } from "react";
import { UploadAdapter } from "../../classes/CustomAdapter";
import { Button } from "../bases/Button";

interface IFormColumn {
  title: string;
  item: React.ReactNode;
}

const FormColumn: React.FC<IFormColumn> = ({ title, item }) => {
  return (
    <div className="flex items-center border">
      <label className="flex-1 text-center p-2">{title}</label>
      <div className="flex-[2] p-2 border-l">{item}</div>
    </div>
  );
};

interface IFormEditor {
  columns: React.ReactNode[];
  dataDescription?: string;
  onSubmit: (dataEditor: string) => void;
  onCancel?: () => void;
  onPreview?: (dataEditor: string) => void;
  isDisplayPreviewBtn?: boolean;
  isDisabledSubmitBtn?: boolean;
}

const FormWithEditor: React.FC<IFormEditor> & { Column: typeof FormColumn } = ({
  columns,
  onSubmit,
  onCancel,
  onPreview,
  dataDescription,
  isDisplayPreviewBtn = true,
  isDisabledSubmitBtn,
}) => {
  // const Editor = dynamic(() => import("./TextEditor"), { ssr: false });
  const [dataEditor, setDataEditor] = useState("");

  const editorRef = useRef();
  const [editorLoaded, setEditorLoaded] = useState(false);
  const { CKEditor, Editor } = editorRef.current || {
    CKEditor: "",
    Editor: "",
  };
  const config = {
    fontSize: {
      options: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32],
      supportAllValues: true,
    },
    simpleUpload: {
      uploadUrl: `${process.env.NEXT_PUBLIC_API_URL}/admin/upload/setting-image`,
      withCredentials: true,
      headers: {
        "X-CSRF-TOKEN": "CSRF-Token",
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    },
    removePlugins: ["Indent", "MediaEmbed"],
    heading: {
      options: [
        {
          model: "paragraph",
          title: "Paragraph",
          class: "ck-heading_paragraph",
        },
        {
          model: "heading1",
          view: "h1",
          title: "Heading 1",
          class: "ck-heading_heading1",
        },
        {
          model: "heading2",
          view: "h2",
          title: "Heading 2",
          class: "ck-heading_heading2",
        },
        {
          model: "heading3",
          view: "h3",
          title: "Heading 3",
          class: "ck-heading_heading3",
        },
      ],
    },
    link: {
      addTargetToExternalLinks: true,
    },
  };

  useEffect(() => {
    setDataEditor(dataDescription || "");
  }, [dataDescription]);

  useEffect(() => {
    (editorRef.current as any) = {
      CKEditor: require("@ckeditor/ckeditor5-react").CKEditor,
      Editor: require("../../../ckeditor5/build/ckeditor"),
    };
    setEditorLoaded(true);
  }, []);

  return (
    <div>
      {columns.map((column, index) => (
        <div key={index}>{column}</div>
      ))}

      {/* <Editor value={string} onChange={handleChangeEditor} /> */}
      <>
        {editorLoaded && (
          <CKEditor
            //@ts-ignore
            onReady={(editor) => {
              return (editor.plugins.get("FileRepository").createUploadAdapter = (loader: any) => {
                return new UploadAdapter(
                  loader,
                  `${process.env.NEXT_PUBLIC_API_URL}/admin/upload/setting-image`
                );
              });
            }}
            data={dataDescription}
            config={config as any}
            editor={Editor}
            onChange={(_: any, editor: any) => setDataEditor(editor.getData())}
          />
        )}
      </>

      <div className="flex items-center mt-4">
        {isDisplayPreviewBtn && (
          <Button
            className="btn btn-primary btn-md w-[120px]"
            onClick={() => onPreview && onPreview(dataEditor)}
          >
            Preview
          </Button>
        )}
        <div className="flex gap-4 mx-auto">
          <Button
            type="button"
            onClick={() => onSubmit(dataEditor)}
            className="btn btn-primary btn-md w-[120px]"
            disabled={isDisabledSubmitBtn}
          >
            Confirm
          </Button>
          <Button className="btn btn-secondary btn-md w-[120px]" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

FormWithEditor.Column = FormColumn;

export default FormWithEditor;
