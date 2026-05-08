export const convertImageUrl = (url: string) => {
  const server = process.env.NEXT_PUBLIC_IMAGE_SERVER || "https://image.smiletoon.com" || "";
  return url.replace(server, "https://admin-image.smiletoon.com");
};
