import axios from "axios";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { AiCharacterService } from "../features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import { IPrepareCharacter } from "../features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";

const DetailCharacterPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { idCharacter } = router.query;
  const [characterDetails, setCharacterDetails] = useState<IPrepareCharacter | null>(null);

  const [characterGender, setCharacterGender] = useState<string>();
  const [characterName, setCharacterName] = useState<string>("");
  const [tempCharacterName, setTempCharacterName] = useState<string>("");

  const handleTabChange = (tab: string) => {
    router.push(`/ai-management/create-character/${idCharacter}/${tab}`);
  };

  useEffect(() => {
    const fetchCharacterName = async () => {
      if (!idCharacter) return;
      try {
        const res = await AiCharacterService.getCharacterCreatedId(Number(idCharacter));
        const data = res.data.data;
        if (data) {
          setCharacterDetails(data);
          setCharacterName(data.name);
          setCharacterGender(data.gender);
        }
      } catch (error) {
        console.error("Error fetching character name:", error);
        if (
          axios.isAxiosError(error) &&
          error?.response?.data?.message.includes("Prepare character not found")
        ) {
          router.push("/ai-management/create-character");
        }
      }
    };

    fetchCharacterName();
  }, [idCharacter]);

  const handleBack = () => {
    const page = Number(sessionStorage.getItem("recordCharacterId")) || 1;

    if (page > 1) {
      router.push(`/ai-management/create-character?page=${page}`);
    } else {
      router.push("/ai-management/create-character");
    }
  };

  const handleSave = async () => {
    try {
      const data = {
        name: tempCharacterName,
        gender: characterGender,
        note: characterDetails?.note || "",
      };
      const res = await AiCharacterService.updateNote(Number(idCharacter), data);
      if (res) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Character updated successfully",
            description: "",
            type: "success",
          })
        );
        setCharacterDetails((prev) =>
          prev === null ? null : { ...prev, name: data.name, gender: data.gender || "" }
        );
      }
    } catch (error) {
      console.error("Error saving character:", error);
      if (axios.isAxiosError(error)) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: error?.response?.data?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Save failed",
            type: "danger",
          })
        );
      }
    }
  };

  useEffect(() => {
    setTempCharacterName(characterName);
  }, [characterName]);

  return (
    <>
      <PageHeaderWithoutState
        tab={"detail"}
        onSetTab={handleTabChange}
        onGoBack={handleBack}
        tabOptions={[
          { label: "Details", value: "detail" },
          { label: "Generated", value: "generated" },
          { label: "New", value: "" },
          { label: "Cut", value: "cut" },
          { label: "Edit", value: "edit" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Create Character {">"} Generate {characterDetails?.name}
          </div>
        }
      />
      <div className="h-full pb-7 px-9">
        <div className="my-4">
          <p className="font-bold mb-2">Character Name</p>
          <Input
            value={tempCharacterName}
            onChange={(e) => setTempCharacterName(e.target.value)}
            className="w-[300px] input-md input-border !border-[1px] mr-[25px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90 "
          />
        </div>
        <div className="mb-4">
          <p className="font-bold mb-2">Gender</p>
          <SelectBox
            defaultValue={characterGender}
            onChange={(value: string | number) => {
              setCharacterGender(value as string);
            }}
            customClassName="!w-[150px] !border-[1px]"
            options={[
              { label: "Female", value: "female" },
              { label: "Male", value: "male" },
            ]}
          />
        </div>
        <Button
          className="btn btn-primary btn-md w-[100px] gap-[5px]"
          onClick={handleSave}
          disabled={!tempCharacterName}
        >
          Save
        </Button>
      </div>
    </>
  );
};

export default DetailCharacterPage;
