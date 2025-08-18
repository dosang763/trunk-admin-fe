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
      "Your image could not be uploaded. Images should be less than or equal to 7 MB and saved as PNG, JPG, JPEG files";

    xhr.addEventListener("error", () => reject(errorText));
    xhr.addEventListener("abort", () => reject(errorText));
    xhr.addEventListener("load", () => {
      const response = xhr.response;
      console.log("🔎 Upload response:", response);

      if (!response || response.error) {
        return reject(response?.error?.message || errorText);
      }

      if (!response || response.error) {
        return reject(response && response.error ? response.error.message : errorText);
      }
      // resolve({
      //   default: `${response.data?.publicUrl}`,
      // });
      resolve({
        default: `${process.env.NEXT_PUBLIC_API_URL}${response.data?.filePath}`,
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
