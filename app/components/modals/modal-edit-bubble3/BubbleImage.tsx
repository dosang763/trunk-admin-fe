import React, { useRef } from "react";
import * as fabric from "fabric";

const { Canvas, FabricImage } = fabric;

const FabricCanvas = () => {
    const canvasRef = useRef<fabric.Canvas | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    React.useEffect(() => {
        canvasRef.current = new Canvas("fabricCanvas", {
            preserveObjectStacking: true,
        });

        return () => {
            canvasRef.current?.dispose();
        };
    }, []);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target?.result;
            if (typeof imageData === "string") {
                FabricImage.fromURL(imageData, { crossOrigin: "anonymous" }).then((img) => {
                    img.set({
                        left: 100,
                        top: 100,
                        scaleX: 1,
                        scaleY: 1,
                        lockUniScaling: false,
                        cornerStyle: "circle",
                        cornerSize: 10,
                    });
                    canvasRef.current?.add(img);
                    canvasRef.current?.setActiveObject(img);
                    canvasRef.current?.renderAll();
                });
            }
        };
        reader.readAsDataURL(file);
    };

    // Trigger the file input dialog
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    // Detect when the image is resized
    React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const onObjectModified = (e: any) => {
            const activeObject = e.target;
            if (activeObject && activeObject.type === "image") {
                console.log("Image resized!", {
                    width: activeObject.width! * activeObject.scaleX!,
                    height: activeObject.height! * activeObject.scaleY!,
                });
            }
        };

        canvas.on("object:modified", onObjectModified);

        return () => {
            canvas.off("object:modified", onObjectModified);
        };
    }, []);

    return (
        <div>
            <h1>Fabric.js: Upload Image and Resize</h1>
            <button onClick={handleUploadClick}>Upload Image</button>
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                accept="image/*"
                onChange={handleFileChange}
            />
            <canvas
                id="fabricCanvas"
                width="800"
                height="600"
                style={{ border: "1px solid #ccc" }}
            ></canvas>
        </div>
    );
};

export default FabricCanvas;
