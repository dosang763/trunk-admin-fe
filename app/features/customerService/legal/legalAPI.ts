import { attachAbortController } from "@/app/classes/AbortSignal";
import { requestCreator, TRequest } from "@/app/classes/API";
import axiosInstance from "../../configuration/AxiosSetup";
import {
  TLegalReturn,
  TLegalRequest,
  TDeleteMultiLegalBody,
  TLegalFormBody,
  TLegalUpdateBody,
  TLegalUpdateStatus,
  TLegalDetailByIdReturn,
  TLegalDetailRequestById,
} from "./type";

const _getListLegalByType: TRequest<TLegalReturn, Partial<TLegalRequest>> = requestCreator<
  TLegalReturn,
  Partial<TLegalRequest>
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/legal-documents`, {
        params,
      })
    );
  });
});

const _deleteMultiLegal: TRequest<boolean, TDeleteMultiLegalBody> = requestCreator<
  boolean,
  TDeleteMultiLegalBody
>((ids) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/legal-documents`, {
        data: ids,
      })
    );
  });
});

const _addLegal: TRequest<boolean, TLegalFormBody> = requestCreator<boolean, TLegalFormBody>(
  (body) => {
    return new Promise((resolve) => {
      resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/legal-documents`, body));
    });
  }
);
const _updateLegal: TRequest<boolean, TLegalUpdateBody> = requestCreator<boolean, TLegalUpdateBody>(
  ({ id, ...body }) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/legal-documents/${id}`, body)
      );
    });
  }
);
const _updateStatusLegal: TRequest<boolean, TLegalUpdateStatus> = requestCreator<
  boolean,
  TLegalUpdateStatus
>(({ id, ...body }) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/legal-documents/${id}/status`,
        body
      )
    );
  });
});
const _getLegalDetailById: TRequest<TLegalDetailByIdReturn, TLegalDetailRequestById> =
  requestCreator<TLegalDetailByIdReturn, TLegalDetailRequestById>(
    ({ id }: TLegalDetailRequestById) => {
      return new Promise((resolve) => {
        resolve(
          axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/legal-documents/${id}`)
        );
      });
    }
  );

const getListLegal = attachAbortController<TLegalReturn, Partial<TLegalRequest>>(
  _getListLegalByType
);

const addLegal = attachAbortController<boolean, TLegalFormBody>(_addLegal);
const updateLegal = attachAbortController<boolean, TLegalUpdateBody>(_updateLegal);
const updateStatusLegal = attachAbortController<boolean, TLegalUpdateStatus>(_updateStatusLegal);
const getLegalDetailById = attachAbortController<TLegalDetailByIdReturn, TLegalDetailRequestById>(
  _getLegalDetailById
);
const deleteMultiLegal = attachAbortController<boolean, TDeleteMultiLegalBody>(_deleteMultiLegal);

const legalAPI = {
  getListLegal,
  addLegal,
  updateLegal,
  getLegalDetailById,
  updateStatusLegal,

  deleteMultiLegal,
};

export default legalAPI;
