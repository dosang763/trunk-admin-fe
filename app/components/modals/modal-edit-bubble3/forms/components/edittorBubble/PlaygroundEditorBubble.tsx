import { Characters2 } from "@/app/API/AIChapterService2.type";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import SelectBoxWithGrid from "@/app/components/modals/modal-edit-bubble/SelectBubble";
import useOutsideClick from "@/app/hooks/useOutsideClick";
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
import { debounce } from "lodash";
import { useCallback, useEffect, useRef, useState } from "react";
import { BubbleDetail } from "../../../Bubbles3";
import { useCharacterOptions } from "../../hooks/useBubbleForm";
import { BubbleColorPicker } from "../BubbleColorPicker";
import { BubbleSizeControls } from "../BubbleSizeControls";
import ToolbarPlugin from "./ToolbarPluginBubble";

interface PlaygroundEditorProps {
  bubbleForm: BubbleDetail;
  onChange: (value: Partial<BubbleDetail>) => void;

  charactersInFrame: Characters2[];
  indexBubble: number;
  onDelete: (index: number) => void;
  isGenerating: boolean;
}

function LoadSavedStatePlugin({ bubbleForm }: { bubbleForm: BubbleDetail }) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    const savedState = bubbleForm.contentJson;
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        editor.setEditorState(editor.parseEditorState(parsedState));
      } catch (e) {
        console.error("Failed to load editor state", e);
      }
    } else {
      const p = document.createElement("p");
      p.innerHTML = bubbleForm?.content ?? "";

      const textStyle = [
        `font-family: ${bubbleForm.fontFamily}`,
        `font-weight: ${getFontWeightName(Number(bubbleForm.fontWeight))}`,
        `font-size: ${bubbleForm.fontSize}px`,
        `color: ${bubbleForm.bubbleFontColor}`,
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
                    format: bubbleForm.fontStyle === "italic" ? 2 : "",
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
    bubbleForm.bubbleFontColor,
    bubbleForm?.content,
    bubbleForm.contentJson,
    bubbleForm.fontFamily,
    bubbleForm.fontSize,
    bubbleForm.fontStyle,
    bubbleForm.fontWeight,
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

const PlaygroundEditor: React.FC<PlaygroundEditorProps> = ({
  bubbleForm,
  onChange,
  charactersInFrame,
  onDelete,
  isGenerating,
  indexBubble,
}) => {
  const [content, setContent] = useState<string>("");
  const [contentJson, setContentJson] = useState<string>("");
  const [isDirty, setIsDirty] = useState(false);
  const [borderdColor, setBorderdColor] = useState(bubbleForm?.bubbleBorderColor);
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState(bubbleForm?.bubbleBackgroundColor);
  const [bubbleType, setBubbleType] = useState(bubbleForm?.bubbleType);
  const [characterUuid, setCharacterUuid] = useState(bubbleForm?.characterUuid);
  const [activeTab, setActiveTab] = useState<"fill" | "stroke">("fill");

  const colorPickerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Event handlers
  const handleColorChange = useCallback(
    (color: any) => {
      const rgbaColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
      setBackgroundColor(rgbaColor);
      onChange({ bubbleBackgroundColor: rgbaColor });
    },
    [onChange]
  );

  const debouncedSetStrokeColorChange = useRef(
    debounce((color: any) => {
      const rgbaColor = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
      setBorderdColor(rgbaColor);
      onChange({ bubbleBorderColor: rgbaColor });
    }, 100)
  ).current;

  useEffect(() => {
    return () => {
      debouncedSetStrokeColorChange.cancel();
    };
  }, [debouncedSetStrokeColorChange]);

  const handleStrokeColorChange = useCallback(
    (color: any) => {
      debouncedSetStrokeColorChange(color);
    },
    [debouncedSetStrokeColorChange]
  );

  useOutsideClick({
    ref: [colorPickerRef, buttonRef],
    handler: () => setColorPickerVisible(false),
  });

  useEffect(() => {
    const isChanged = content.trim() !== bubbleForm.content?.trim();
    setIsDirty(isChanged);
  }, [content, contentJson, bubbleForm.content, bubbleForm.contentJson]);

  const editorConfig = {
    namespace: "MyEditor",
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

  const optionCharacter = useCharacterOptions(charactersInFrame);

  useEffect(() => {
    setBorderdColor(bubbleForm?.bubbleBorderColor);
    setBackgroundColor(bubbleForm?.bubbleBackgroundColor);
    setColorPickerVisible(false);
    setActiveTab("fill");
    setBubbleType(bubbleForm?.bubbleType);
  }, [bubbleForm, indexBubble, setBubbleType]);

  return (
    <LexicalComposer initialConfig={editorConfig}>
      <div className="border rounded p-4">
        <div className="flex flex-col gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="font-bold">Speaker</div>
            <SelectBox
              customClassName="text-[14px] max-w-[200px] min-w-[130px] !border-[1px]"
              placeholder="Select Speaker"
              options={optionCharacter}
              defaultValue={characterUuid === null || characterUuid === "" ? "none" : characterUuid}
              disabled={isGenerating}
              onChange={(value: any) =>
                onChange({
                  characterUuid: (value === "none" ? "" : value).toString(),
                })
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-bold">Bubble Type</div>
            <SelectBoxWithGrid
              value={bubbleType}
              onChange={(v: any) =>
                onChange({
                  bubbleType: v.toString(),
                })
              }
              disabled={isGenerating}
            />
          </div>

          <BubbleSizeControls
            bubbleInfo={bubbleForm}
            onChange={onChange}
            isGenerating={isGenerating}
          />

          <BubbleColorPicker
            colorPickerVisible={colorPickerVisible}
            setColorPickerVisible={setColorPickerVisible}
            backgroundColor={backgroundColor}
            borderdColor={borderdColor}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            handleColorChange={handleColorChange}
            handleStrokeColorChange={handleStrokeColorChange}
            colorPickerRef={colorPickerRef}
            buttonRef={buttonRef}
          />
        </div>
        <ToolbarPlugin bubbleForm={bubbleForm} isGenerating={isGenerating} />
        <RichTextPlugin
          contentEditable={
            <div
              className="border rounded p-[2%] min-h-[64px] bg-white max-w-[690px]"
              style={{ backgroundColor: backgroundColor }}
            >
              <ContentEditable
                className="outline-none w-full editor-content text-center"
                contentEditable={!isGenerating}
              />
            </div>
          }
          placeholder={<div className="editor-placeholder"></div>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <OnChangeWithSavePlugin setContentJson={setContentJson} setContent={setContent} />
        <LoadSavedStatePlugin bubbleForm={bubbleForm} />
        <Button
          className="btn btn-primary px-6 py-2 rounded-lg gap-2 mt-3"
          onClick={() => onChange({ content, contentJson })}
          disabled={!isDirty || isGenerating}
        >
          Apply
        </Button>
      </div>
      <div className="mt-2">
        <Button
          className="btn btn-primary px-6 py-2 rounded-lg"
          onClick={() => onDelete(indexBubble)}
          disabled={isGenerating}
        >
          Delete Dialogue bubble
        </Button>
      </div>
    </LexicalComposer>
  );
};

export default PlaygroundEditor;
