import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";

export type TTermOfUseData = {
  id: number;
  title: string;
  uniqueIdentifierName: string;
  name: string;
  content: string;
  views: string;
  status: "active" | "inactive";
  type: "faq" | "term" | "policy";
  createdAt: string;
  updatedAt: string;
};

export type TTermOfUseReturn = {
  data: TTermOfUseData[];
};

export type TTermOfUseRequest = {
  type: "faq" | "term" | "policy";
};

export type TDeleteItemListTermOfUse = {
  ids: number[];
};

export type TTermOfUseRegistrationBody = {
  name: string;
  title: string;
  uniqueIdentifierName: string;
  content: string;
  status: "active" | "inactive";
  type: "faq" | "term" | "policy";
};

export type TTermOfUseRegistrationByIdBody = {
  id: number;
  name: string;
  title: string;
  uniqueIdentifierName: string;
  content: string;
  status: "active" | "inactive";
  type: "faq" | "term" | "policy";
  createdAt?: string;
};

export type TTermOfUseRequestById = {
  id: number;
};

export type TTerOfUseByIdReturn = {
  data: TTermOfUseData;
};

const _getListTermOfUse: TRequest<TTermOfUseReturn, TTermOfUseRequest> = requestCreator<
  TTermOfUseReturn,
  TTermOfUseRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/resource`, {
        params: { ...options },
      }),
    );
  });
});

const _deleteItemListTermOfUse: TRequest<boolean, TDeleteItemListTermOfUse> = requestCreator<
  boolean,
  TDeleteItemListTermOfUse
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.post(`${process.env.NEXT_PUBLIC_API_URL}/resource/delete`, {
        ...options,
      }),
    );
  });
});

const _addTermOfUse: TRequest<boolean, TTermOfUseRegistrationBody> = requestCreator<
  boolean,
  TTermOfUseRegistrationBody
>((body) => {
  return new Promise((resolve) => {
    resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/resource`, body));
  });
});

const _updateTermOfUse: TRequest<boolean, TTermOfUseRegistrationByIdBody> = requestCreator<
  boolean,
  TTermOfUseRegistrationByIdBody
>(({ id, name, title, uniqueIdentifierName, content, status }: TTermOfUseRegistrationByIdBody) => {
  const body = { name, title, uniqueIdentifierName, content, status };
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/resource/${id}`, body));
  });
});

const _getTermOfUseById: TRequest<TTerOfUseByIdReturn, TTermOfUseRequestById> = requestCreator<
  TTerOfUseByIdReturn,
  TTermOfUseRequestById
>(({ id }: TTermOfUseRequestById) => {
  return new Promise((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/resource/${id}`));
  });
});

const getListTermOfUse = attachAbortController<TTermOfUseReturn, TTermOfUseRequest>(
  _getListTermOfUse,
);

const deleteItemListTermOfUse = attachAbortController<boolean, TDeleteItemListTermOfUse>(
  _deleteItemListTermOfUse,
);

const addTermOfUse = attachAbortController<boolean, TTermOfUseRegistrationBody>(_addTermOfUse);

const updateTermOfUse = attachAbortController<boolean, TTermOfUseRegistrationByIdBody>(
  _updateTermOfUse,
);

const getTermOfUseById = attachAbortController<TTerOfUseByIdReturn, TTermOfUseRequestById>(
  _getTermOfUseById,
);

const termOfUseAPI = {
  getListTermOfUse,
  deleteItemListTermOfUse,
  addTermOfUse,
  updateTermOfUse,
  getTermOfUseById,
};

export default termOfUseAPI;
