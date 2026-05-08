import Pica from "pica";
import React, { useRef, useState } from "react";

const ImageSharpen: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [sharpenedImage, setSharpenedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const applySharpening = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const w = canvas.width;
    const h = canvas.height;
    const sharpenMatrix = [0, -1, 0, -1, 5, -1, 0, -1, 0];

    const applyKernel = (x: number, y: number) => {
      let r = 0,
        g = 0,
        b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const px = (y + ky) * w + (x + kx);
          const weight = sharpenMatrix[(ky + 1) * 3 + (kx + 1)];
          r += data[px * 4] * weight;
          g += data[px * 4 + 1] * weight;
          b += data[px * 4 + 2] * weight;
        }
      }
      return [
        Math.min(255, Math.max(0, r)),
        Math.min(255, Math.max(0, g)),
        Math.min(255, Math.max(0, b)),
      ];
    };

    const newData = new Uint8ClampedArray(data);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        const [r, g, b] = applyKernel(x, y);
        newData[i] = r;
        newData[i + 1] = g;
        newData[i + 2] = b;
      }
    }

    ctx.putImageData(new ImageData(newData, w, h), 0, 0);
  };

  const sharpenImage = async () => {
    if (!image) return;
    const img = new Image();
    img.src = image;
    img.onload = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      const pica = Pica();
      const sharpenedCanvas = document.createElement("canvas");
      sharpenedCanvas.width = img.width;
      sharpenedCanvas.height = img.height;

      await pica.resize(canvas, sharpenedCanvas, { quality: 3 });
      applySharpening(sharpenedCanvas);
      setSharpenedImage(sharpenedCanvas.toDataURL());
    };
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} />
      <br />
      <br />
      {image && <img src={image} alt="Original" />}
      <br />
      <button onClick={sharpenImage} disabled={!image}>
        Sharpen Image
      </button>
      <br />
      <br />
      {sharpenedImage && <img src={sharpenedImage} alt="Sharpened" />}
    </div>
  );
};

export default ImageSharpen;
