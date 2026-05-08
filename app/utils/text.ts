export const replaceCurrencyText = (sentence: string, curType: string) => {
  const checkIncludesCharecter = sentence.includes("RT");
  return checkIncludesCharecter ? sentence.replace("RT", curType) : sentence.replace("GT", curType);
};

export const renderNameBasedOnIndex = (index: number) => {
  switch (index) {
    case 0:
      return "Common";
    case 1:
      return "Rare";
    case 2:
      return "Unique";
    case 3:
      return "Heroic";
    case 4:
      return "Legendary";
  }
};

export const renderTextColor = (text?: string) => {
  switch (text?.toLowerCase()) {
    case "rare":
      return "text-[#0F69E1]";
    case "unique":
      return "text-[#9B51E0]";
    case "legendary":
      return "text-[#ECAF53]";
    default:
      return "";
  }
};
export const renderNumberColor = (number: number) => {
  switch (number) {
    case 1:
      return "text-[#EAE424]";
    case 2:
      return "text-[#81DB00]";
    case 3:
      return "text-[#9B83FF]";
    case 4:
      return "text-[#ECAF53]";
    default:
      return "";
  }
};

export const renderNameBasedOnItemType = (text: string) => {
  switch (text) {
    case "0":
      return "Memory";
    case "1":
      return "Focus";
    case "2":
      return "Endurance";
    case "3":
      return "Luck";
  }
};
