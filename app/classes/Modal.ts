import React, { ReactNode } from "react";
import UploadCharacterImageModal, {
  IUploadCharacterImageModalProps,
} from "../components/commons/UploadCharacterImageModal";
import UploadImageModal, { IUploadImageProps } from "../components/commons/UploadImageModal";
import AbortSellingModal, { IAbortSellingModalProps } from "../components/modals/AbortSellingModal";
import AdminRequestModal, { IAdminRequestModalProps } from "../components/modals/AdminRequestModal";
import AnnoucementModal, { IAnnoucementModalProps } from "../components/modals/AnnoucementModal";
import AutomatedReplyModal, {
  IAutomatedReplyModalProps,
} from "../components/modals/AutomatedReplyModal";
import ChangePasswordModal, {
  IChangePasswordModalProps,
} from "../components/modals/ChangePasswordModal";
import ConfirmApproveClaimRequestModal, {
  IConfirmApproveClaimRequestModal,
} from "../components/modals/ConfirmApproveClaimRequestModal";
import ConfirmChangeUserPasswordModal, {
  IConfirmChangeUserPasswordNodalProps,
} from "../components/modals/ConfirmChangeUserPasswordModal";
import ConfirmDeleteBadgeModal, {
  IDeleteBadgeModal,
} from "../components/modals/ConfirmDeleteBadgeModal";
import ConfirmDeleteItemConfigurationModal, {
  IDeleteItemModal,
} from "../components/modals/ConfirmDeleteItemModal";
import ConfirmDeleteStaminaModal, {
  IDeleteEarningStaminaModal,
} from "../components/modals/ConfirmDeleteStaminaModal";
import ConfirmLogoutModal, {
  IConfirmLogoutModalProps,
} from "../components/modals/ConfirmLogoutModal";
import ConfirmModal, { IConfirmModalProps } from "../components/modals/ConfirmModal";
import ConfirmReasonModal, {
  IConfirmReasonModalProps,
} from "../components/modals/ConfirmReasonModal";
import ConfirmPurchaseModal, {
  IConfirmPurchaseModalProps,
} from "../components/modals/ConfirmPurchaseModal";
import ConfirmRejectClaimRequestModal from "../components/modals/ConfirmRejectClaimRequestModal";
import ConfirmSanctionsActionsModal, {
  IConfirmSanctionsModalProps,
} from "../components/modals/ConfirmSanctionsActionsModal";
import CreateAdminAccountModal, {
  ICreateAdminAccountModalProps,
} from "../components/modals/CreateAdminAccountModal";
import DistributeNftModal, {
  IDistributeNftModalProps,
} from "../components/modals/DistributeNftModal";
import ListAdminQAModal from "../components/modals/ListAdminQAModal";
import ListResponseQAModal, {
  IListResponseQAModalProps,
} from "../components/modals/ListResponseQAModal";
import LoginHistoryModal, { ILoginHistoryModalProps } from "../components/modals/LoginHistoryModal";
import MakeOfferModal, { IMakeOfferModalProps } from "../components/modals/MakeOfferModal";
import MemberSanctionsModal, {
  IMemberSanctionsModalProps,
} from "../components/modals/MemberSanctionsModal";
import ModalPreviewImage, { IModalPreviewImageProps } from "../components/modals/ModalPreViewImage";
import PermissionSettingModal, {
  IPermissionSettingModalProps,
} from "../components/modals/PermissionSettingModal";
import PreviewNotificationsModal, {
  IPreviewNotificationsModal,
  TDataParamsModals,
} from "../components/modals/PreviewNotificationsModal";
import StaminaHpHistory, {
  IStaminaHpHistoryProps,
} from "../components/modals/StaminaHPHistoryModal";
import UserIdNotificationIndividualModal, {
  IUserIdNotificationIndividualModalProps,
} from "../components/modals/UserIdNotificationIndividualModal";
import UserPartnerHistoryModal, {
  IUserPartnerHistoryModalProps,
} from "../components/modals/UserPartnerHistoryModal";
import WalletHistoryModal, {
  IWalletHistoryModalProps,
} from "../components/modals/WalletHistoryModal";
import WarningUploadModal, {
  IWarningUploadModalProps,
} from "../components/modals/WarningUploadModal";
import { TClaimRequestData } from "../features/claim/claimSlice";
import { TUserIndividual } from "../features/customerService/notifications/notificationsSlice";
import PreviewEpisodeModal, {
  IPreviewEpisodeProps,
  PreviewEpisode,
} from "../components/modals/PreviewEpisodeModal";
import ConfirmApproveClaimRequestWebtoonAuthorModal from "../components/modals/ConfirmApproveClaimRequestWebtoonAuthorModal";
import ConfirmRejectClaimRequestWebtoonAuthorModal from "../components/modals/ConfirmRejectClaimRequestWebtoonAuthorModal";
import ModalSearchComics, {
  ModalSearchComicsProps,
} from "../components/DisplayManagement/ModalSearchComics";
import { ComicFilter } from "../features/content/comic/comicSlice";
import DetailContentStatsModal, {
  IDetailContentStatsModalProps,
} from "../components/modals/DetailContentStatsModal";
import SafeModeModal, { ISafeModeModalProps } from "../components/modals/SafeModeModal";
import AutoRenewalTestModal, {
  IAutoRenewalTestModalProps,
} from "../components/modals/AutoRenewalTestModal";
import ModalVipMembership, {
  IModalVipMembershipProps,
} from "../components/modals/ModalVipMembership";
import BulkEditAdultModal, {
  IBulkEditAdultModalProps,
} from "../components/modals/BulkEditAdultModal";
import ConfirmAdultImage, { IConfirmAdultImageProps } from "../components/modals/ConfirmAdultImage";

export const MODALS = [
  "popup/announcement",
  "popup/confirm-purchase",
  "popup/abort-selling",
  "popup/make-offer",
  "popup/permission-setting",
  "popup/confirm",
  "popup/confirm-reason",
  "popup/create-admin-account",
  "popup/upload-images",
  "popup/confirm-delete-badge",
  "popup/confirm-delete-item",
  "popup/confirm-delete-earning-stamina",
  "popup/confirm-approve-claim-request",
  "popup/confirm-approve-claim-request-webtoon-author",
  "popup/confirm-reject-claim-request",
  "popup/confirm-reject-claim-request-webtoon-author",
  "popup/admin-request",
  "popup/view-minted-date",
  "popup/list-response-qa",
  "popup/list-admin-qa",
  "popup/login-history",
  "popup/wallet-history",
  "popup/preview-image-modal",
  "popup/preview-notification-modal",
  "popup/distribute-nft",
  "popup/upload-character-images",
  "popup/member-sanctions",
  "popup/confirm-sanctions-actions",
  "popup/change-password",
  "popup/confirm-change-user-password",
  "popup/user-partner-history",
  "popup/confirm-logout",
  "popup/automated-reply",
  "popup/warning-upload-image",
  "popup/user-id-individual",
  "popup/stamina-hp-history",
  "popup/preview-episode",
  "popup/search-comics",
  "popup/detail-contents-stats",
  "popup/family-safe",
  "popup/auto-renewal-test",
  "popup/vip-membership",
  "popup/bulk-edit-adult-images",
  "popup/confirm-adult-image",
] as const;

export type TModal = (typeof MODALS)[number];

export type TModalData = {
  type?: TModal;
  title?: string;
  content?: ReactNode;
  bCloseButtonOn?: boolean;
  onActionHandler?: (data?: any) => void;
  onCancelHandler?: (data?: any) => void;
  propsState?: unknown;
  confirmText?: string;
  cancelText?: string;
  customClassnameContent?: string;
  userId?: number;
  qaId?: number;
  // For: Display management
  idsSelected?: number[];
  filterDefault?: Partial<ComicFilter>;
  maxItems?: number;
  isBannerModal?: boolean;
  cssButtonConfirm?: string;
  cssButtonCancel?: string;
  disableButtonConfirm?: boolean;
  disableButtonCancel?: boolean;
};

interface IModalInitializeObject extends TModalData {
  container?: HTMLBodyElement;
}

interface IModal extends IModalInitializeObject {
  closeHandler?: () => void;
}

class Modal implements IModal {
  protected _type?: TModal;
  protected _title?: string;
  protected _content?: ReactNode | string;
  protected _container?: HTMLBodyElement;
  protected _bCloseButtonOn = true;
  protected _onCloseHandler?: () => void;
  protected _onCancelHandler?: (data?: any) => void;
  protected _onActionHandler?: (data?: any) => void;
  protected _propsState?: unknown;
  protected _confirmText?: string;
  protected _cancelText?: string;
  protected _customClassnameContent?: string;
  protected _cssButtonConfirm?: string;
  protected _cssButtonCancel?: string;
  protected _userId?: number;
  protected _qaId?: number;
  // For: Display management
  protected _idsSelected?: number[];
  protected _filterDefault?: Partial<ComicFilter>;
  protected _maxItems?: number;
  protected _isBannerModal?: boolean;
  protected _disableButtonConfirm?: boolean;
  protected _disableButtonCancel?: boolean;

  static *generateFromQueue(
    queue: Array<TModalData>,
    container: HTMLElement,
  ): Generator<JSX.Element | null> {
    while (queue.length > 0) {
      const modal = new Modal({ ...queue[0] });
      yield modal.renderElement(container);
    }
  }

  constructor(initializeObject: IModalInitializeObject) {
    this._type = initializeObject.type;
    this._title = initializeObject.title;
    this._content = initializeObject.content;
    this._bCloseButtonOn = initializeObject.bCloseButtonOn ?? true;
    this._onActionHandler = initializeObject.onActionHandler;
    this._onCancelHandler = initializeObject.onCancelHandler;
    this._propsState = initializeObject.propsState;
    this._confirmText = initializeObject.confirmText;
    this._cancelText = initializeObject.cancelText;
    this._customClassnameContent = initializeObject.customClassnameContent;
    this._cssButtonConfirm = initializeObject.cssButtonConfirm;
    this._cssButtonCancel = initializeObject.cssButtonCancel;
    this._userId = initializeObject.userId;
    this._qaId = initializeObject.qaId;
    // For: Display management
    this._idsSelected = initializeObject.idsSelected;
    this._filterDefault = initializeObject.filterDefault;
    this._maxItems = initializeObject.maxItems;
    this._isBannerModal = initializeObject.isBannerModal;
    this._disableButtonConfirm = initializeObject.disableButtonConfirm;
    this._disableButtonCancel = initializeObject.disableButtonCancel;
  }

  public renderElement(container: HTMLElement): JSX.Element | null {
    switch (this._type) {
      case "popup/announcement": {
        return React.createElement<IAnnoucementModalProps>(AnnoucementModal, {
          container,
          kind: "normal",
          title: this._title,
          content: this._content,
        });
      }

      case "popup/confirm-delete-earning-stamina": {
        return React.createElement<IDeleteEarningStaminaModal>(ConfirmDeleteStaminaModal, {
          container,
          title: this._title,
          content: this._content,
          propsState: this._propsState,
          customClassnameContent: this._customClassnameContent,
        });
      }

      case "popup/confirm-purchase": {
        return React.createElement<IConfirmPurchaseModalProps>(ConfirmPurchaseModal, {
          container,
        });
      }

      case "popup/abort-selling": {
        return React.createElement<IAbortSellingModalProps>(AbortSellingModal, {
          container,
        });
      }

      case "popup/make-offer": {
        return React.createElement<IMakeOfferModalProps>(MakeOfferModal, {
          container,
        });
      }

      case "popup/permission-setting": {
        return React.createElement<IPermissionSettingModalProps>(PermissionSettingModal, {
          container,
          propsState: this._propsState,
        });
      }

      case "popup/confirm": {
        return React.createElement<IConfirmModalProps>(ConfirmModal, {
          container,
          title: this._title,
          content: this._content,
          onConfirmHandler: this._onActionHandler ? () => this._onActionHandler?.() : undefined,
          onCancelHandler: this._onCancelHandler ? () => this._onCancelHandler?.() : undefined,
          confirmText: this._confirmText,
          cancelText: this._cancelText,
          customClassnameContent: this._customClassnameContent,
          cssButtonConfirm: this._cssButtonConfirm,
          cssButtonCancel: this._cssButtonCancel,
          disableButtonConfirm: this._disableButtonConfirm,
          disableButtonCancel: this._disableButtonCancel,
        });
      }

      case "popup/confirm-reason": {
        return React.createElement<IConfirmReasonModalProps>(ConfirmReasonModal, {
          container,
          title: this._title,
          content: this._content,
          onConfirmHandler: this._onActionHandler
            ? (reason: string) => this._onActionHandler?.(reason)
            : undefined,
          onCancelHandler: this._onCancelHandler
            ? (reason: string) => this._onCancelHandler?.(reason)
            : undefined,
          confirmText: this._confirmText,
          cancelText: this._cancelText,
          customClassnameContent: this._customClassnameContent,
          cssButtonConfirm: this._cssButtonConfirm,
          cssButtonCancel: this._cssButtonCancel,
        });
      }

      case "popup/create-admin-account": {
        return React.createElement<ICreateAdminAccountModalProps>(CreateAdminAccountModal, {
          container,
          onConfirmHandler: this._onActionHandler,
        });
      }

      case "popup/upload-images": {
        return React.createElement<IUploadImageProps>(UploadImageModal, {
          container,
          title: this._title,
          propsState: this._propsState,
        });
      }

      case "popup/confirm-delete-badge": {
        return React.createElement<IDeleteBadgeModal>(ConfirmDeleteBadgeModal, {
          container,
          title: this._title,
          content: this._content,
          propsState: this._propsState,
          customClassnameContent: this._customClassnameContent,
        });
      }

      case "popup/confirm-delete-item": {
        return React.createElement<IDeleteItemModal>(ConfirmDeleteItemConfigurationModal, {
          container,
          title: this._title,
          content: this._content,
          propsState: this._propsState,
          customClassnameContent: this._customClassnameContent,
        });
      }

      case "popup/confirm-approve-claim-request": {
        return React.createElement<IConfirmApproveClaimRequestModal>(
          ConfirmApproveClaimRequestModal,
          {
            container,
            propsState: this._propsState as TClaimRequestData,
          },
        );
      }

      case "popup/confirm-approve-claim-request-webtoon-author": {
        return React.createElement<IConfirmApproveClaimRequestModal>(
          ConfirmApproveClaimRequestWebtoonAuthorModal,
          {
            container,
            propsState: this._propsState as TClaimRequestData,
          },
        );
      }

      case "popup/confirm-reject-claim-request": {
        return React.createElement<IConfirmApproveClaimRequestModal>(
          ConfirmRejectClaimRequestModal,
          {
            container,
            propsState: this._propsState as TClaimRequestData,
          },
        );
      }

      case "popup/confirm-reject-claim-request-webtoon-author": {
        return React.createElement<IConfirmApproveClaimRequestModal>(
          ConfirmRejectClaimRequestWebtoonAuthorModal,
          {
            container,
            propsState: this._propsState as TClaimRequestData,
          },
        );
      }

      case "popup/admin-request": {
        return React.createElement<IAdminRequestModalProps>(AdminRequestModal, {
          container,
          userId: this._userId,
        });
      }

      case "popup/list-response-qa": {
        return React.createElement<IListResponseQAModalProps>(ListResponseQAModal, {
          container,
          qaId: this._qaId,
          // userId: this._userId,
        });
      }

      case "popup/list-admin-qa": {
        return React.createElement<IListResponseQAModalProps>(ListAdminQAModal, {
          container,
          qaId: this._qaId,
          // userId: this._userId,
        });
      }

      case "popup/login-history": {
        return React.createElement<ILoginHistoryModalProps>(LoginHistoryModal, {
          container,
          userId: this._userId,
        });
      }

      case "popup/wallet-history": {
        return React.createElement<IWalletHistoryModalProps>(WalletHistoryModal, {
          container,
          userId: this._userId,
        });
      }

      case "popup/preview-image-modal": {
        return React.createElement<IModalPreviewImageProps>(ModalPreviewImage, {
          container,
          imageUrl: this._propsState as string,
        });
      }

      case "popup/preview-notification-modal": {
        return React.createElement<IPreviewNotificationsModal>(PreviewNotificationsModal, {
          container,
          data: this._propsState as TDataParamsModals,
        });
      }

      case "popup/distribute-nft": {
        return React.createElement<IDistributeNftModalProps>(DistributeNftModal, {
          container,
          userId: this._userId,
        });
      }

      case "popup/upload-character-images": {
        return React.createElement<IUploadCharacterImageModalProps>(UploadCharacterImageModal, {
          container,
          title: this._title,
          propsState: this._propsState,
        });
      }

      case "popup/member-sanctions": {
        return React.createElement<IMemberSanctionsModalProps>(MemberSanctionsModal, {
          container,
        });
      }

      case "popup/vip-membership": {
        return React.createElement<IModalVipMembershipProps>(ModalVipMembership, {
          container,
          onActionHandler: this._onActionHandler,
          propsState: this._propsState as IModalVipMembershipProps["propsState"],
        });
      }

      case "popup/confirm-sanctions-actions": {
        return React.createElement<IConfirmSanctionsModalProps>(ConfirmSanctionsActionsModal, {
          container,
          propsState: this._propsState as {
            id: number;
            typeConfirm: "confirmSanctions" | "cancelSanctions";
          },
        });
      }

      case "popup/change-password": {
        return React.createElement<IChangePasswordModalProps>(ChangePasswordModal, {
          container,
          propsState: this._propsState as {
            id: number;
            email: string;
            password?: string;
          },
        });
      }
      case "popup/family-safe": {
        return React.createElement<ISafeModeModalProps>(SafeModeModal, {
          container,
          propsState: this._propsState as {
            id: number;
            safeModeAvailable: boolean;
          },
          onActionHandler: this._onActionHandler,
        });
      }

      case "popup/auto-renewal-test": {
        return React.createElement<IAutoRenewalTestModalProps>(AutoRenewalTestModal, {
          container,
          propsState: this._propsState as {
            id: number;
            isWhitelistedForTestingPlans: boolean;
          },
          onActionHandler: this._onActionHandler,
        });
      }

      case "popup/confirm-change-user-password": {
        return React.createElement<IConfirmChangeUserPasswordNodalProps>(
          ConfirmChangeUserPasswordModal,
          {
            container,
            propsState: this._propsState as {
              id: string;
              email: string;
              password: string;
            },
          },
        );
      }

      case "popup/user-partner-history": {
        return React.createElement<IUserPartnerHistoryModalProps>(UserPartnerHistoryModal, {
          container,
          propsState: this._propsState as {
            userId: number;
          },
        });
      }

      case "popup/confirm-logout": {
        return React.createElement<IConfirmLogoutModalProps>(ConfirmLogoutModal, {
          container,
        });
      }

      case "popup/automated-reply": {
        return React.createElement<IAutomatedReplyModalProps>(AutomatedReplyModal, {
          container,
          onActionHandler: this._onActionHandler,
        });
      }
      case "popup/warning-upload-image": {
        return React.createElement<IWarningUploadModalProps>(WarningUploadModal, {
          container,
          propsState: this._propsState as {
            setIsDirty: (isDirty: boolean) => void;
          },
        });
      }

      case "popup/user-id-individual": {
        return React.createElement<IUserIdNotificationIndividualModalProps>(
          UserIdNotificationIndividualModal,
          {
            container,
            propsState: this._propsState as {
              notificationId: number;
              listUserIdData?: TUserIndividual[];
            },
          },
        );
      }
      case "popup/stamina-hp-history": {
        return React.createElement<IStaminaHpHistoryProps>(StaminaHpHistory, {
          container,
        });
      }
      case "popup/preview-episode": {
        return React.createElement<IPreviewEpisodeProps>(PreviewEpisodeModal, {
          container,
          propsState: this._propsState as PreviewEpisode,
        });
      }

      case "popup/search-comics": {
        return React.createElement<ModalSearchComicsProps>(ModalSearchComics, {
          container,
          idsSelected: this._idsSelected ?? [],
          filterDefault: this._filterDefault ?? {},
          maxItems: this._maxItems,
          onSave: this._onActionHandler,
          isBannerModal: this._isBannerModal,
        });
      }
      case "popup/detail-contents-stats": {
        return React.createElement<IDetailContentStatsModalProps>(DetailContentStatsModal, {
          container,
          propsState: this._propsState as {
            contentId: number;
            title: string;
          },
        });
      }

      case "popup/bulk-edit-adult-images": {
        return React.createElement<IBulkEditAdultModalProps>(BulkEditAdultModal, {
          container,
          onActionHandler: this._onActionHandler,
          propsState: this._propsState as IBulkEditAdultModalProps["propsState"],
        });
      }

      case "popup/confirm-adult-image": {
        return React.createElement<IConfirmAdultImageProps>(ConfirmAdultImage, {
          container,
          onActionHandler: this._onActionHandler,
          propsState: this._propsState as {
            id?: number;
            typeConfirm: "updateAdult";
            adultType?: string;
            totalAdultComics19?: number;
            totalAdultComics17?: number;
          },
        });
      }

      default:
        return null;
    }
  }

  public get container(): HTMLBodyElement | undefined {
    return this._container;
  }

  public set container(v: HTMLBodyElement | undefined) {
    this._container = v;
  }

  public get type(): TModal | undefined {
    return this._type;
  }

  public set type(v: TModal | undefined) {
    this._type = v;
  }

  public get title(): string | undefined {
    return this._title;
  }

  public set title(v: string | undefined) {
    this._title = v;
  }

  public get content(): ReactNode {
    return this._content;
  }

  public set content(v: ReactNode) {
    this._content = v;
  }

  public get bCloseButtonOn(): boolean {
    return this._bCloseButtonOn;
  }

  public set bCloseButtonOn(v: boolean) {
    this._bCloseButtonOn = v;
  }
}

export default Modal;
