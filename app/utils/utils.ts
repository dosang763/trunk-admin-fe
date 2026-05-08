import BigNumber from "bignumber.js";
import html2canvas from "html2canvas-pro";
import { RARITY, RARITY_NAME } from "../classes/Character";
import { IImageState } from "../components/modals/modal-edit-bubble3/EditArea";
import { FONT_FAMILY, FONT_STYLE_NAME, FONTS, fontWeightMap } from "../constants/font";
import { ACTIVITY_SUBTYPE } from "../features/activityTracking/userTrackingSlice";

export const copyToClipboard = async (text: string) => {
  if ("clipboard" in navigator) {
    return await navigator.clipboard.writeText(text);
  } else {
    return document.execCommand("copy", true, text);
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const removeEmptyElementFromObj = (obj: any) => {
  const entries = Object.entries(obj);
  const arrEmptyElement = entries.filter((item) => !item[1]);
  arrEmptyElement.map((item) => {
    delete obj[item[0]];
  });

  return obj;
};

export const scrollToEndOfElement = (id: string) => {
  const element = document.getElementById(id);
  if (!element) return;
  element.scrollBy({ top: 9999, behavior: "smooth" });
};

export const capitalizeFirstLetter = (text: string) => {
  if (!text || (text && text.toLocaleLowerCase() === "null")) return "-";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const checkOnlyNullOrUndefined = (text: string | number | null | undefined | any) => {
  return !text && text !== 0 ? "-" : text;
};

export const convertRarity = (rarity: RARITY) => {
  switch (rarity) {
    case RARITY.COMMON:
      return RARITY_NAME.COMMON;
    case RARITY.RARE:
      return RARITY_NAME.RARE;
    case RARITY.UNIQUE:
      return RARITY_NAME.UNIQUE;
    case RARITY.HEROIC:
      return RARITY_NAME.HEROIC;
    case RARITY.LEGENDARY:
      return RARITY_NAME.LEGENDARY;
    default:
      return "";
  }
};

export const convertClassification = (
  subType: ACTIVITY_SUBTYPE,
  type: string,
  adminName?: string
) => {
  if (!adminName) return "-";
  switch (subType) {
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_HP:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_SRT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_SGT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_STAMINA:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_CHARACTER:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_EQUIPMENT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_BADGE:
      return `earning (admin_${adminName})`;
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_HP:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_SRT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_SGT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_STAMINA:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_CHARACTER:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_EQUIPMENT:
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_BADGE:
      return `spending (admin_${adminName})`;
    default:
      return type;
  }
};

export const exportScene = async (
  element: HTMLElement,
  type: "jpg" | "png" = "png",
  fileName?: string,
  scale?: number
) => {
  if (!element) return;

  // eslint-disable-next-line no-useless-catch
  try {
    const canvas = await html2canvas(element, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      scale: window.devicePixelRatio,
      // foreignObjectRendering: true,
      // onclone: (cloned) => convertAllImagesToBase64(cloned),
    });

    const resizedCanvas = document.createElement("canvas");
    const aspectRatio = element.offsetHeight / element.offsetWidth;
    resizedCanvas.width = element.offsetWidth;
    resizedCanvas.height = Math.round(element.offsetWidth * aspectRatio);
    const ctx = resizedCanvas.getContext("2d");

    if (ctx) {
      // ctx.imageSmoothingEnabled = true;
      // ctx.imageSmoothingQuality = "high";

      ctx.drawImage(canvas, 0, 0, resizedCanvas.width, resizedCanvas.height);
      const dataUrl = resizedCanvas.toDataURL(`image/${type === "jpg" ? "jpeg" : type}`);

      const link = document.createElement("a");
      link.download = fileName || `comic-panel.${type}`;
      link.href = dataUrl;
      link.click();
    } else {
      throw new Error("Failed to create canvas context");
    }
  } catch (error) {
    throw error;
  }
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, _) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

export const resizeTextareaByContent = (textareaRef: HTMLTextAreaElement) => {
  if (textareaRef) {
    textareaRef.style.height = "auto";
    textareaRef.style.height = `${textareaRef.scrollHeight}px`;
  }
};

export const exportUrlImage = async (
  element: HTMLElement,
  type: "jpg" | "png" = "png",
  fileName?: string,
  scale?: number
) => {
  if (!element) return;

  // Preload all images with crossOrigin before capturing
  const images = element.getElementsByTagName("img");
  await Promise.all(
    Array.from(images).map(
      (img) =>
        new Promise((resolve, reject) => {
          const newImg = new Image();
          newImg.crossOrigin = "anonymous";
          newImg.onload = () => {
            img.src = newImg.src;
            resolve(null);
          };
          newImg.onerror = reject;
          newImg.src = img.src;
        })
    )
  );

  try {
    const canvas = await html2canvas(element, {
      useCORS: true,
      allowTaint: false, // Change to false
      backgroundColor: "white",
      scale: 1,
      imageTimeout: 0,
      logging: true,
      onclone: (clonedDoc) => {
        const clonedImages = clonedDoc.getElementsByTagName("img");
        Array.from(clonedImages).forEach((img) => {
          img.crossOrigin = "anonymous";
        });
      },
    });

    const resizedCanvas = document.createElement("canvas");
    const aspectRatio = element.offsetHeight / element.offsetWidth;
    resizedCanvas.width = element.offsetWidth;
    resizedCanvas.height = Math.round(element.offsetWidth * aspectRatio);
    const ctx = resizedCanvas.getContext("2d");

    if (!ctx) throw new Error("Failed to create canvas context");

    // ctx.imageSmoothingEnabled = true;
    // ctx.imageSmoothingQuality = "high";

    try {
      ctx.drawImage(canvas, 0, 0, resizedCanvas.width, resizedCanvas.height);
      const dataUrl = resizedCanvas.toDataURL(`image/${type === "jpg" ? "jpeg" : type}`);

      // Return the data URL instead of downloading
      const link = document.createElement("a");

      link.download = fileName || `comic-panel.${type}`;
      link.href = dataUrl;
      // link.click();

      return dataUrl;
    } catch (error) {
      console.error("Canvas export error:", error);
      return "";
    }
  } catch (error) {
    console.error("HTML2Canvas error:", error);
    return "";
  }
};

export const getImageConfig = async (
  editState:
    | Pick<
        IImageState,
        | "width"
        | "height"
        | "left"
        | "top"
        | "originalImage"
        | "scaleX"
        | "scaleY"
        | "cropX"
        | "cropY"
        | "cropWidth"
        | "cropHeight"
      >
    | undefined
): Promise<string | undefined> => {
  if (!editState) return;
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = editState.originalImage;
    image.onload = () => {
      const newWidth = editState.width;
      const newHeight = editState.height;
      const scaleX = editState.scaleX || 1;
      const scaleY = editState.scaleY || 1;
      const cropX = editState.cropX || 0;
      const cropY = editState.cropY || 0;
      const cropWidth = editState.cropWidth || editState.width;
      const cropHeight = editState.cropHeight || editState.height;

      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = newWidth;
      tempCanvas.height = newHeight;
      const ctx = tempCanvas.getContext("2d");

      if (!ctx) {
        reject("Canvas context not available.");
        return;
      }

      ctx.scale(scaleX, scaleY);
      ctx.drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

      try {
        const dataUrl = tempCanvas.toDataURL("image/png");
        resolve(dataUrl);
      } catch (error) {
        reject("Error converting canvas to dataURL.");
      }
    };

    image.onerror = () => reject("Error loading image.");
  });
};

export const getCanvasImageConfig = async (
  editState:
    | Pick<
        IImageState,
        | "width"
        | "height"
        | "left"
        | "top"
        | "originalImage"
        | "scaleX"
        | "scaleY"
        | "cropX"
        | "cropY"
        | "cropWidth"
        | "cropHeight"
      >
    | undefined
): Promise<HTMLCanvasElement | undefined> => {
  if (!editState) return;

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = editState.originalImage;

    image.onload = () => {
      const cropX = editState.cropX || 0;
      const cropY = editState.cropY || 0;
      const cropWidth = editState.cropWidth || editState.width;
      const cropHeight = editState.cropHeight || editState.height;

      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = cropWidth;
      tempCanvas.height = cropHeight;
      const ctx = tempCanvas.getContext("2d");

      if (!ctx) {
        reject("Canvas context not available.");
        return;
      }

  // Draw the cropped image onto the canvas
      ctx.drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

      resolve(tempCanvas);
    };

    image.onerror = () => reject("Error loading image.");
  });
};

export interface EditConfig {
  image: string;
  left: number;
  top: number;
  width: number;
  height: number;
  frameWidth: number;
  frameHeight: number;
  scaleX: number;
  scaleY: number;
  angle: number;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
}

export const downloadImageFromUrl = async (
  imageUrl: string,
  exportType: "jpg" | "png" = "png",
  fileName?: string,
  editConfig?: EditConfig
) => {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = imageUrl;

  img.onload = () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!editConfig) {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    } else {
      const { width, height, scaleX, scaleY, angle = 0 } = editConfig;

      const visibleWidth = width * scaleX;
      const visibleHeight = height * scaleY;

      const sourceWidth = visibleWidth / scaleX;
      const sourceHeight = visibleHeight / scaleY;

      const radians = (angle * Math.PI) / 180;

      const cos = Math.abs(Math.cos(radians));
      const sin = Math.abs(Math.sin(radians));

      const rotatedCanvasWidth = visibleWidth * cos + visibleHeight * sin;
      const rotatedCanvasHeight = visibleWidth * sin + visibleHeight * cos;

      canvas.width = rotatedCanvasWidth;
      canvas.height = rotatedCanvasHeight;

      ctx.translate(rotatedCanvasWidth / 2, rotatedCanvasHeight / 2);

      ctx.rotate(radians);

      ctx.drawImage(
        img,
        0, // sourceX
        0, // sourceY
        sourceWidth,
        sourceHeight,
        -visibleWidth / 2, // destX
        -visibleHeight / 2, // destY
        visibleWidth,
        visibleHeight
      );
    }

    const dataUrl = canvas.toDataURL(`image/${exportType}`);
    const link = document.createElement("a");
    link.download = fileName || `export.${exportType}`;
    link.href = dataUrl;
    link.click();
  };
};

export function exportElementAsSvg(element: HTMLElement | null) {
  if (!element) return;

  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(element);
  const blob = new Blob([svgStr], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "exported.svg";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportAsHighResImage(element: HTMLElement | null) {
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 1, // Increase scale to preserve details
    backgroundColor: null, // Keep transparent
    useCORS: true,
  });

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "exported-image.png";
  link.click();
}

export function getFabricImageCenter(fabricImage: any) {
  if (!fabricImage) return null;

  const { left, top, scaleX, scaleY, angle, width, height } = fabricImage;

  // Size after scaling
  const displayWidth = width * scaleX;
  const displayHeight = height * scaleY;

  // Center before rotation
  const centerX = left + displayWidth / 2;
  const centerY = top + displayHeight / 2;

  // Convert angle to radians
  const rad = (angle * Math.PI) / 180;

  // Center after rotation
  const rotatedX = Math.cos(rad) * (centerX - left) - Math.sin(rad) * (centerY - top) + left;
  const rotatedY = Math.sin(rad) * (centerX - left) + Math.cos(rad) * (centerY - top) + top;

  return { x: rotatedX, y: rotatedY };
}
export function getImageCenter(data: any) {
  if (!data) return null;

  const { left, top, width, height } = data;
  const x = left + width / 2;
  const y = top + height / 2;

  return { x, y };
}
export const resizeImageWithCanvas = async (
  file: File,
  maxWidth: number,
  maxHeight: number,
  outputType: "file" | "blob" | "dataURL" = "file",
  imageType: "image/jpeg" | "image/png" = "image/jpeg",
  quality = 1
): Promise<File | Blob | string> => {
  const imageBitmap = await createImageBitmap(file);
  const ratio = Math.min(maxWidth / imageBitmap.width, maxHeight / imageBitmap.height, 1);

  const width = Math.round(imageBitmap.width * ratio);
  const height = Math.round(imageBitmap.height * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  ctx.drawImage(imageBitmap, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error("Canvas toBlob failed"));
        if (outputType === "blob") return resolve(blob);
        if (outputType === "dataURL") {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        } else {
          const resizedFile = new File([blob], file.name, { type: imageType });
          resolve(resizedFile);
        }
      },
      imageType,
      quality
    );
  });
};

export const fontSizes = Array.from({ length: 100 }, (_, i) => ({
  label: (i + 1).toString(),
  value: (i + 1).toString(),
}));

export const getFontStyles = (fontName: string) => {
  const font = FONT_FAMILY[fontName as keyof typeof FONT_FAMILY] ?? FONT_FAMILY["EB Garamond"];
  return Object.keys(font).map((key) => ({
    label: FONT_STYLE_NAME[key as keyof typeof font] ?? key.charAt(0).toUpperCase() + key.slice(1),
    value: key,
  }));
};

export const stylesColorPicker = {
  default: {
    picker: {
      boxShadow: "none",
    },
  },
};

export const fontWeightToStringMap: { [key: number]: string } = {};

Object.entries(fontWeightMap).forEach(([name, weight]) => {
  if (!fontWeightToStringMap[weight]) {
    fontWeightToStringMap[weight] = name; // Only keep the first occurrence
  }
});

export function getFontWeightName(weight: number | string): string {
  if (typeof weight === "string") {
    // If already a string (e.g., "bold", "700"), return as-is
    return weight;
  }

  // Exact match (e.g., 700 → "bold")
  if (fontWeightToStringMap[weight]) {
    return fontWeightToStringMap[weight];
  }

  // If no exact match, find the closest named weight
  const knownWeights = Object.keys(fontWeightToStringMap).map(Number);
  const closest = knownWeights.reduce((prev, curr) =>
    Math.abs(curr - weight) < Math.abs(prev - weight) ? curr : prev
  );

  return fontWeightToStringMap[closest] || weight.toString();
}
export function getFontFamilyByValue(value: string): string | undefined {
  const font = FONTS.find((f) => f.value === value);
  return font?.style.fontFamily;
}

export const getFontFamilyKey = (actualFontName: string): string => {
  for (const [key, fontData] of Object.entries(FONT_FAMILY)) {
    for (const [weight, fontName] of Object.entries(fontData)) {
      if (fontName === actualFontName) {
        return key;
      }
    }
  // Fallback: check if key matches the font name
    if (key === actualFontName) {
      return key;
    }
  }
  return actualFontName; // Return as-is if not found
};

export const getFontWeightKey = (weightValue: number | string): string => {
  const numericWeight = typeof weightValue === "string" ? parseInt(weightValue) : weightValue;

  // Find nearest key in fontWeightMap
  let closestKey = "regular";
  let smallestDiff = Infinity;

  for (const [key, value] of Object.entries(fontWeightMap)) {
    const diff = Math.abs(value - numericWeight);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      closestKey = key;
    }
  }

  return closestKey;
};

export const get: any = (object: Record<string | number, any>, path: string, defaultValue = {}) =>
  path
    .split(/[\.\[\]\'\"]/)
    .filter((p) => p)
    .reduce((o, p) => (o ? o[p] : defaultValue), object);

export function naturalSort(array: string[]): string[] {
  return array
    .slice()
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
}

export function validateRequiredFields(obj: Record<string, any>): boolean {
  return Object.values(obj).every(
    (value) =>
      value !== undefined && value !== null && !(typeof value === "string" && value.trim() === "")
  );
}

export const sum = (...args: (number | string)[]) => {
  return args.reduce((a, b) => new BigNumber(a).plus(new BigNumber(b)).toNumber(), 0);
};
