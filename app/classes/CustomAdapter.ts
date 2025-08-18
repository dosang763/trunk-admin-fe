export class UploadAdapter {
  private loader: any;
  private linkUrl: string;
  xhr: XMLHttpRequest | null = null;

  constructor(loader: any, linkUrl: string) {
    this.loader = loader;
    this.linkUrl = linkUrl;
  }

  upload() {
    return this.loader.file.then(
      (file: File) =>
        new Promise((resolve, reject) => {
          this._initRequest();
          this._initListeners(resolve, reject, file);
          this._sendRequest(file);
        })
    );
  }

  abort() {
    if (this.xhr) {
      this.xhr.abort();
    }
  }

  _initRequest() {
    this.xhr = new XMLHttpRequest();
    this.xhr.open("POST", this.linkUrl, true);
    this.xhr.responseType = "json";

    const token = `Bearer ${localStorage.getItem("accessToken")}`;
    this.xhr.setRequestHeader("Authorization", token);
  }

  _initListeners(resolve: any, reject: any, file: File) {
    if (!this.xhr) return;
    const xhr = this.xhr;
    const loader = this.loader;

    const errorText =
      "Your image could not be uploaded. Please upload PNG, JPG, or JPEG files <= 7 MB.";

    xhr.addEventListener("error", () => reject(errorText));
    xhr.addEventListener("abort", () => reject(errorText));
    xhr.addEventListener("load", () => {
      const response = xhr.response;
      console.log("🔎 Upload response:", response);

      if (!response || response.error) {
        return reject(response?.error?.message || errorText);
      }

      // ✅ Auto detect URL field
      const imageUrl =
        response.data?.publicUrl ||
        response.data?.url ||
        response.publicUrl ||
        response.url ||
        response.link ||
        response.filePath ||
        response.path ||
        null;

      if (!imageUrl) {
        return reject("Upload thành công nhưng không tìm thấy URL ảnh!");
      }

      console.log("✅ Final image URL:", imageUrl);

      resolve({
        default: imageUrl,
      });
    });

    // progress
    if (xhr.upload) {
      xhr.upload.addEventListener("progress", (evt: ProgressEvent) => {
        if (evt.lengthComputable) {
          loader.uploadTotal = evt.total;
          loader.uploaded = evt.loaded;
        }
      });
    }
  }

  _sendRequest(file: File) {
    if (!this.xhr) return;
    const data = new FormData();
    data.append("image", file);
    this.xhr.send(data);
  }
}
