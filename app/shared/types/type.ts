export interface IMeta {
  duration: string;
  message: string;
  statusCode: number;
  timestamp: string;
}

export interface IData<Data> extends IMeta {
  data: Data;
}

export type IResponseData<Data> = {
  data: IData<Data>;
};
