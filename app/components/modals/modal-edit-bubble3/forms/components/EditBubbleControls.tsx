import React, { useEffect, useState } from "react";

import { FONTS, fontWeightMap } from "@/app/constants/font";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
} from "lexical";

const fontFamilies = FONTS.map((font) => font.value).sort();
const fontSizes = ["12px", "14px", "16px", "18px", "20px", "24px", "32px"];
const fontWeightOptions = Object.keys(fontWeightMap);
const fontStyleOptions = ["normal", "italic"];

type LexicalEditorProps = {
  initialContent?: string;
  onSave: (html: string) => void;
};

function LexicalErrorBoundary({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const [style, setStyle] = useState({
    fontFamily: "Arial",
    fontSize: "16px",
    fontWeight: "normal",
    fontStyle: "normal",
    color: "#000000",
  });

  const updateStyle = (newStyle: Partial<typeof style>) => {
    const mergedStyle = { ...style, ...newStyle };
    setStyle(mergedStyle);

    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        const text = selection.getTextContent();
        const styledNode = $createTextNode(text);
        styledNode.setStyle(
          `font-family: ${mergedStyle.fontFamily}; font-size: ${
            mergedStyle.fontSize
          }; font-weight: ${fontWeightMap[mergedStyle.fontWeight] || 400}; font-style: ${
            mergedStyle.fontStyle
          }; color: ${mergedStyle.color};`
        );
        selection.insertNodes([styledNode]);
      }
    });
  };

  return (
    <div className="flex flex-wrap gap-3 mb-4 p-3 bg-gray-50 rounded-md border">
      <select
        value={style.fontSize}
        onChange={(e) => updateStyle({ fontSize: e.target.value })}
        className="px-2 py-1 text-sm border rounded"
      >
        {fontSizes.map((size) => (
          <option key={size}>{size}</option>
        ))}
      </select>

      <select
        value={style.fontWeight}
        onChange={(e) => updateStyle({ fontWeight: e.target.value })}
        className="px-2 py-1 text-sm border rounded"
      >
        {fontWeightOptions.map((weight) => (
          <option key={weight} value={weight}>
            {weight}
          </option>
        ))}
      </select>

      <select
        value={style.fontStyle}
        onChange={(e) => updateStyle({ fontStyle: e.target.value })}
        className="px-2 py-1 text-sm border rounded"
      >
        {fontStyleOptions.map((style) => (
          <option key={style} value={style}>
            {style}
          </option>
        ))}
      </select>

      <select
        value={style.fontFamily}
        onChange={(e) => updateStyle({ fontFamily: e.target.value })}
        className="px-2 py-1 text-sm border rounded"
      >
        {fontFamilies.map((font) => (
          <option key={font}>{font}</option>
        ))}
      </select>

      <input
        type="color"
        value={style.color}
        onChange={(e) => updateStyle({ color: e.target.value })}
        className="w-8 h-8 border rounded"
      />
    </div>
  );
}

function SaveButton({ onSave }: { onSave: (html: string) => void }) {
  const [editor] = useLexicalComposerContext();

  const handleSave = () => {
    editor.update(() => {
      const rootElement = document.createElement("div");
      const editorElem = editor.getRootElement();
      if (editorElem) {
        rootElement.innerHTML = editorElem.innerHTML;
        onSave(rootElement.innerHTML);
      }
    });
  };

  return (
    <button
      onClick={handleSave}
      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
    >
      Save Changes
    </button>
  );
}

export const LexicalEditor: React.FC<LexicalEditorProps> = ({ initialContent = "", onSave }) => {
  const initialConfig = {
    namespace: "MyEditor",
    theme: {
      paragraph: "mb-2",
    },
    onError: (error: Error) => console.error(error),
  };

  const [initialReady, setInitialReady] = useState(false);

  function OnInitPlugin() {
    const [editor] = useLexicalComposerContext();

    useEffect(() => {
      if (initialReady) return;

      editor.update(() => {
        const root = $getRoot();
        root.clear();
        const paragraph = $createParagraphNode();
        const textNode = $createTextNode("");
        textNode.setStyle(
          "font-family: Arial; font-size: 16px; font-weight: 400; font-style: normal; color: #000000;"
        );
        paragraph.append(textNode);
        root.append(paragraph);
      });

      setInitialReady(true);
    }, [editor]);

    return null;
  }

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="max-w-3xl mx-auto p-6 border border-gray-300 rounded">
        <Toolbar />
        <RichTextPlugin
          contentEditable={
            <ContentEditable className="min-h-[200px] p-4 border rounded focus:outline-none" />
          }
          placeholder={<div className="p-4 text-gray-400">Enter some text...</div>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <OnInitPlugin />
        <SaveButton onSave={onSave} />
      </div>
    </LexicalComposer>
  );
};
