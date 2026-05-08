export const ComicUtils = {
  getColorGenre: (genreTitle: string) => {
    const genre = genreColor.find((e) => e.title === genreTitle.toLowerCase());
    return genre ? genre?.value : "text-black/50 dark:text-white/50";
  },
};

const genreColor = [
  {
    title: "romance",
    value: "text-[rgba(255,88,188,1)]",
  },
  {
    title: "fantasy",
    value: "text-[rgba(0,201,201,1)]",
  },
  {
    title: "drama",
    value: "text-[rgba(255,107,0,1)]",
  },
  {
    title: "action",
    value: "text-[rgba(88,85,255,1)]",
  },
  {
    title: "sci-fi",
    value: "text-[rgba(134,77,255,1)]",
  },
  {
    title: "comedy",
    value: "text-[rgba(0,184,40,1)]",
  },
  {
    title: "thriller",
    value: "text-[rgba(255,47,60,1)]",
  },
  {
    title: "sports",
    value: "text-[rgba(0,78,169,1)]",
  },
  {
    title: "horror",
    value: "text-[rgba(173,89,89,1)]",
  },
];
