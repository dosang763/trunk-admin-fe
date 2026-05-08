export class UploadAdapter {
  private loader: any;
  private linkUrl: string;
  private xhr: XMLHttpRequest | null = null;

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

  private _initRequest() {
    this.xhr = new XMLHttpRequest();
    this.xhr.open("POST", this.linkUrl, true);
    this.xhr.responseType = "json";

    const token = localStorage.getItem("accessToken");
    if (token) {
      this.xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }
    this.xhr.setRequestHeader("Accept", "application/json");
  }

  private _initListeners(resolve: any, reject: any, file: File) {
    if (!this.xhr) return;
    const xhr = this.xhr;
    const loader = this.loader;

    const errorText =
      "Your image could not be uploaded. Images should be less than or equal to 7 MB and saved as PNG, JPG, JPEG files";

    xhr.addEventListener("error", () => reject(errorText));
    xhr.addEventListener("abort", () => reject(errorText));
    xhr.addEventListener("load", () => {
      const response = xhr.response;
      console.log("🔎 Upload response:", response);

      if (!response || response.error || !response.data) {
        return reject(response?.error?.message || errorText);
      }

      // Ưu tiên dùng publicUrl
      let imageUrl: string | null = null;
      if (response.data.publicUrl) {
        imageUrl = response.data.publicUrl;
      } else if (response.data.publicThumbnailUrl) {
        imageUrl = response.data.publicThumbnailUrl;
      } else if (response.data.filePath) {
        // fallback cho trường hợp chỉ có filePath
        imageUrl = `${process.env.NEXT_PUBLIC_API_URL}${response.data.filePath}`;
      }

      if (!imageUrl) {
        return;
      }

      resolve({
        default: imageUrl, // 👈 CKEditor bắt buộc phải có key "default"
      });
    });

    // Theo dõi tiến trình upload
    if (xhr.upload) {
      xhr.upload.addEventListener("progress", (evt: ProgressEvent) => {
        if (evt.lengthComputable) {
          loader.uploadTotal = evt.total;
          loader.uploaded = evt.loaded;
        }
      });
    }
  }

  // Gửi file qua API
  private _sendRequest(file: File) {
    if (!this.xhr) return;
    const data = new FormData();

    data.append("image", file);

    this.xhr.send(data);
  }
}
