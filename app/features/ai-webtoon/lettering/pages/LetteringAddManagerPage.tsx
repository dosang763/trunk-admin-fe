import { useRouter } from "next/router";

import { Button } from "@/app/components/bases/Button";
import { useLetteringManagerPage } from "../hooks/useLetteringManagerPage";
import ReorderableListManager from "../components/ReorderableListManager";

export default function LetteringAddManagerPage() {
  const router = useRouter();
  const {
    languages,
    setLanguages,
    letteringTypes,
    setLetteringTypes,
    handleCreateLanguage,
    handleCreateType,
    handleDeleteLanguage,
    handleDeleteType,
    handleUpdateManager,
  } = useLetteringManagerPage();

  return (
    <div className="grid grid-rows-[80px_auto_auto] pb-7 px-9 mt-3">
      <h1 className="text-[28px] font-bold text-[#171717]/90 self-center">
        Admin {">"} AI Webtoon {">"} Lettering {">"} Add Manager
      </h1>

      <ReorderableListManager
        type="type"
        title="Type"
        items={letteringTypes}
        setItems={setLetteringTypes}
        onCreate={handleCreateType}
        onDelete={handleDeleteType}
      />
      <ReorderableListManager
        type="language"
        title="Language"
        items={languages}
        setItems={setLanguages}
        onCreate={handleCreateLanguage}
        onDelete={handleDeleteLanguage}
      />

      <div className="flex justify-center gap-4 mt-8">
        <Button
          className="btn btn-md btn-primary w-[200px]"
          onClick={() => router.push("/ai-management/lettering")}
        >
          Cancel
        </Button>
        <Button className="btn btn-md btn-green-primary w-[200px]" onClick={handleUpdateManager}>
          Confirm
        </Button>
      </div>
    </div>
  );
}
