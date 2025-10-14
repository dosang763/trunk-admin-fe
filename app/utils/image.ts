export const convertImageUrl = (url: string) => {
  const server = process.env.NEXT_PUBLIC_IMAGE_SERVER || "";
  return url.replace(server, "http://64.62.132.61:8080");
};
