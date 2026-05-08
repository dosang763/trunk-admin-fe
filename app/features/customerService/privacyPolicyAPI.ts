import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";

export type TPrivacyPolicyData = {
  id: number;
  title: string;
  uniqueIdentifierName: string;
  name: string;
  content: string;
  views: string;
  status: "active" | "inactive";
  type: "policy";
  createdAt: string;
  updatedAt: string;
};

export type TPrivacyPolicyReturn = {
  data: TPrivacyPolicyData[];
};

export type TPrivacyPolicyRequest = {
  type: "policy";
};

export type TDeleteItemListPrivacyPolicy = {
  ids: number[];
};

export type TPrivacyPolicyRegistrationBody = {
  name: string;
  title: string;
  uniqueIdentifierName: string;
  content: string;
  status: "active" | "inactive";
  type: "policy";
};

export type TPrivacyPolicyRegistrationByIdBody = {
  id: number;
  name: string;
  title: string;
  uniqueIdentifierName: string;
  content: string;
  status: "active" | "inactive";
  type: "policy";
  createdAt: string;
};

export type TPrivacyPolicyRequestById = {
  id: number;
};

export type TPrivacyPolicyByIdReturn = {
  data: TPrivacyPolicyData;
};

const _getListPrivacyPolicy: TRequest<TPrivacyPolicyReturn, TPrivacyPolicyRequest> = requestCreator<
  TPrivacyPolicyReturn,
  TPrivacyPolicyRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/resource`, {
        params: { ...options },
      })
    );
  });
});

const _deleteItemListPrivacyPolicy: TRequest<unknown, TDeleteItemListPrivacyPolicy> =
  requestCreator<unknown, TDeleteItemListPrivacyPolicy>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/resource/delete`, {
          ...options,
        })
      );
    });
  });

const _addPrivacyPolicy: TRequest<boolean, TPrivacyPolicyRegistrationBody> = requestCreator<
  boolean,
  TPrivacyPolicyRegistrationBody
>((body) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/resource`, body));
  });
});

const _updatePrivacyPolicy: TRequest<boolean, TPrivacyPolicyRegistrationByIdBody> = requestCreator<
  boolean,
  TPrivacyPolicyRegistrationByIdBody
>(
  ({
    id,
    name,
    title,
    uniqueIdentifierName,
    content,
    status,
  }: TPrivacyPolicyRegistrationByIdBody) => {
    const body = { name, title, uniqueIdentifierName, content, status };
    return new Promise((resolve) => {
      resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/resource/${id}`, body));
    });
  }
);

const _getPrivacyPolicyById: TRequest<TPrivacyPolicyByIdReturn, TPrivacyPolicyRequestById> =
  requestCreator<TPrivacyPolicyByIdReturn, TPrivacyPolicyRequestById>(
    ({ id }: TPrivacyPolicyRequestById) => {
      return new Promise((resolve) => {
        resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/resource/${id}`));
      });
    }
  );

const getListPrivacyPolicy = attachAbortController<TPrivacyPolicyReturn, TPrivacyPolicyRequest>(
  _getListPrivacyPolicy
);

const deleteItemListPrivacyPolicy = attachAbortController<unknown, TDeleteItemListPrivacyPolicy>(
  _deleteItemListPrivacyPolicy
);

const addPrivacyPolicy = attachAbortController<boolean, TPrivacyPolicyRegistrationBody>(
  _addPrivacyPolicy
);

const updatePrivacyPolicy = attachAbortController<boolean, TPrivacyPolicyRegistrationByIdBody>(
  _updatePrivacyPolicy
);

const getPrivacyPolicyById = attachAbortController<
  TPrivacyPolicyByIdReturn,
  TPrivacyPolicyRequestById
>(_getPrivacyPolicyById);

const privacyPolicyAPI = {
  getListPrivacyPolicy,
  deleteItemListPrivacyPolicy,
  addPrivacyPolicy,
  updatePrivacyPolicy,
  getPrivacyPolicyById,
};

export default privacyPolicyAPI;
