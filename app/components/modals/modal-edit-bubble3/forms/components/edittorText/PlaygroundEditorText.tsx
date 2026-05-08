import { IText3 } from "@/app/API/AIChapterService3.type";
import { Button } from "@/app/components/bases/Button";
import { getFontWeightName } from "@/app/utils/utils";
import { $generateHtmlFromNodes } from "@lexical/html";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ElementFormatType } from "lexical";
import { useEffect, useState } from "react";
import ToolbarPluginText from "./ToolbarPluginText";

interface PlaygroundEditorProps {
  index: number;
  text: IText3;
  isGenerating: boolean;
  onChange: (b: Partial<IText3>) => void;
  onDelete: (idx: number) => void;
}

function LoadSavedStatePlugin({ textForm }: { textForm: IText3 }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const savedState = textForm.textJson;
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        editor.setEditorState(editor.parseEditorState(parsedState));
      } catch (e) {
        console.error("Failed to load editor state", e);
      }
    } else {
      const p = document.createElement("p");
      p.innerHTML = textForm?.text ?? "";

      const textStyle = [
        `font-family: ${textForm.fontFamily}`,
        `font-weight: ${getFontWeightName(Number(textForm.fontWeight))}`,
        `font-size: ${textForm.fontSize}px`,
        `color: ${textForm.fontColor}`,
      ]
        .filter(Boolean)
        .join(";");

      try {
        const stateDefault = {
          root: {
            children: [
              {
                children: [
                  {
                    detail: 0,
                    format: textForm.fontStyle === "italic" ? 2 : "",
                    mode: "normal",
                    style: textStyle,
                    text: p.textContent,
                    type: "text",
                    version: 1,
                  },
                ],
                direction: null,
                format: "",
                indent: 0,
                type: "paragraph",
                version: 1,
                textFormat: 2,
              },
            ],
            direction: null,
            format: "" as ElementFormatType,
            indent: 0,
            type: "root",
            version: 1,
            textFormat: 2,
          },
        };
        editor.setEditorState(editor.parseEditorState(stateDefault));
      } catch (e) {
        console.error("Failed to load editor state", e);
      }
    }
  }, [
    textForm.textJson,
    textForm.text,
    textForm.fontColor,
    textForm.fontFamily,
    textForm.fontSize,
    textForm.fontStyle,
    textForm.fontWeight,
    editor,
  ]);

  return null;
}
function OnChangeWithSavePlugin({
  setContentJson,
  setContent,
}: {
  setContentJson: (value: string) => void;
  setContent: (value: string) => void;
}) {
  const [editor] = useLexicalComposerContext();

  return (
    <OnChangePlugin
      onChange={(editorState) => {
        const stateJSON = JSON.stringify(editorState);
        editorState.read(() => {
          const html = $generateHtmlFromNodes(editor);
          setContentJson(stateJSON);
          setContent(html);
        });
      }}
    />
  );
}

const PlaygroundEditorText: React.FC<PlaygroundEditorProps> = ({
  index,
  text: textForm,
  isGenerating,
  onChange,
  onDelete,
}) => {
  const [content, setContent] = useState<string>("");
  const [contentJson, setContentJson] = useState<string>("");

  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const isChanged = content.trim() !== textForm.text?.trim();
    setIsDirty(isChanged);
  }, [content, contentJson, textForm.text, textForm.textJson]);

  const editorConfig = {
    namespace: "MyEditorText",
    theme: {
      paragraph: "my-paragraph",
      heading: {
        h1: "text-2xl font-bold",
        h2: "text-xl font-bold",
      },
      text: {
        bold: "font-bold",
        italic: "normal",
        underline: "underline",
      },
    },
    onError(error: Error) {
      throw error;
    },
    nodes: [],
  };

  return (
    <LexicalComposer initialConfig={editorConfig}>
      <div className="border rounded p-4">
        <ToolbarPluginText textForm={textForm} isGenerating={isGenerating} />
        <RichTextPlugin
          contentEditable={
            <div className="border rounded p-[5px] min-h-[64px] bg-white max-w-[690px]">
              <ContentEditable
                className="outline-none w-full editor-content"
                contentEditable={!isGenerating}
              />
            </div>
          }
          placeholder={<div className="editor-placeholder"></div>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />

        <OnChangeWithSavePlugin setContentJson={setContentJson} setContent={setContent} />

        <LoadSavedStatePlugin textForm={textForm} />

        <Button
          className="btn btn-primary px-6 py-2 rounded-lg gap-2 mt-3"
          onClick={() => onChange({ text: content, textJson: contentJson, zIndex: index })}
          disabled={!isDirty || isGenerating}
        >
          Apply
        </Button>
      </div>

      <div className="mt-2">
        <Button
          className="btn btn-primary px-6 py-2 rounded-lg"
          onClick={() => onDelete(index)}
          disabled={isGenerating}
        >
          Delete Text
        </Button>
      </div>
    </LexicalComposer>
  );
};

export default PlaygroundEditorText;
