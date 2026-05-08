import React from "react";
import { LangEN } from "../../languages/LangEN";
import MLanguages, { ILanguage, TLanguage } from "../../languages/languages";

export interface IAppContext {
  state: {
    lang: ILanguage;
    langSelected: TLanguage;
  };
  setLangSelected?: React.Dispatch<React.SetStateAction<TLanguage>>;
}

const AppContext: React.Context<IAppContext> = React.createContext<IAppContext>({
  state: {
    lang: MLanguages.get("en") || LangEN,
    langSelected: "en",
  },
});

export default AppContext;
