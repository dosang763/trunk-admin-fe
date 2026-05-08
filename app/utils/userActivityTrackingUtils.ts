import {
  NFT_BADGE_ADDRESS,
  NFT_CHARACTER_ADDRESS,
  NFT_EQUIPMENT_ADDRESS,
  TMG_ADDRESS,
} from "../constants/contractAddress";
import {
  ACTIVITY_SUBTYPE,
  TUserActivityTrackingData,
  TUserWalletActivity,
  TX_HISTORY_TYPE,
} from "../features/activityTracking/userTrackingSlice";
import { EEventPartnerSite } from "../features/event/eventListSlice";
import { ITransBurn } from "../features/transBurn/transBurnSlice";
import { ITokenList } from "../features/user/userSlice";
import { formatIntBalance, shortenString } from "./format";
import { capitalizeFirstLetter } from "./utils";

export const getFromSubType = (
  record?: TUserActivityTrackingData | ITransBurn | ITokenList,
): {
  partner: string;
  action: string;
  asset: string;
  toonCode: string;
  episodeCode: string;
} => {
  const subType = record?.subType;
  if (!subType)
    return {
      partner: "-",
      action: "-",
      asset: "-",
      toonCode: "-",
      episodeCode: "-",
    };
  switch (subType) {
    case ACTIVITY_SUBTYPE.WEBTOON_BUY_EPISODE:
      return {
        partner: "-",
        action: record.note || "",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.BUY_CHARACTER:
      return {
        partner: "-",
        action: `Buy Character #${record.asset || ""}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.SELL_CHARACTER:
      return {
        partner: "-",
        action: `Sell Character #${record?.asset || ""}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.BUY_EQUIPMENT:
      return {
        partner: "-",
        action: `Buy Equipment #${record?.asset || ""}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.SELL_EQUIPMENT:
      return {
        partner: "-",
        action: `Sell Equipment #${record?.asset || ""}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.CLAIM_BADGE:
      return {
        partner: "-",
        action: `Claim badge ${record?.note || record.activity?.note} #${record.asset}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.SELL_BADGE:
      return {
        partner: "-",
        action: `Sell Badge ${record?.asset}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.UPGRADE_EQUIPMENT:
      return {
        partner: "-",
        action: `Get new equipment #${record?.asset} level ${
          record?.note || record.activity?.note
        }`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.OPEN_GIFT_BOX:
      return {
        partner: "-",
        action: "Open gift box",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.MINT_NEW_CHARACTER:
      return {
        partner: "-",
        action: `Mint a new character - #${record?.asset}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.READ_TO_EARN:
      return {
        partner: record?.describe?.webtoonEpisodesId
          ? capitalizeFirstLetter(EEventPartnerSite.TOOTHREE)
          : capitalizeFirstLetter(EEventPartnerSite.TOOMICS),
        action: `Read - ${record?.describe?.comics || ""} - ep ${
          Number(record?.describe?.episode) || record?.describe?.episodeString
        }`,
        asset: `Character #${record?.asset || "-"}`,
        toonCode: record?.describe?.toonCode || "-",
        episodeCode: record?.describe?.episodeCode || "-",
      };
    case ACTIVITY_SUBTYPE.READ_TO_EARN_WITH_EVENT:
      const note = JSON.parse(record?.note as any);
      return {
        partner: capitalizeFirstLetter(note.partnerSite),
        action: `Success - "${note.name}"(${note.id})`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.BUY_BADGE:
      return {
        partner: "-",
        action: `Buy Badge ${record?.asset}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.LEVEL_UP:
      return {
        partner: "-",
        action: `Level up character #${record.asset} from level ${
          Number(record.note || record.activity?.note) - 1
        } to level ${record.note || record.activity?.note}`,
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.REFILL_STAMINA:
      return {
        partner: "-",
        action: "Refill stamina",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.REFILL_HP:
      return {
        partner: "-",
        action: "Refill HP",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.WITHDRAW_TOKEN:
      return {
        partner: "-",
        action: "Withdraw Token",
        asset: "",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_SGT:
      return {
        partner: "-",
        action: "Receive FLKZ from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_SGT:
      return {
        partner: "-",
        action: "Deduct FLKZ by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_SRT:
      return {
        partner: "-",
        action: "Receive EP from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };
    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_SRT:
      return {
        partner: "-",
        action: "Deduct EP by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_HP:
      return {
        partner: "-",
        action: "Receive HP from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_HP:
      return {
        partner: "-",
        action: "Deduct HP by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_STAMINA:
      return {
        partner: "-",
        action: "Receive Stamina from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_STAMINA:
      return {
        partner: "-",
        action: "Deduct Stamina by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_CHARACTER:
      return {
        partner: "-",
        action: "Receive Character from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_CHARACTER:
      return {
        partner: "-",
        action: "Deduct Character by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_EQUIPMENT:
      return {
        partner: "-",
        action: "Receive Equipment from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_EQUIPMENT:
      return {
        partner: "-",
        action: "Deduct Equipment by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_PAYMENT_BADGE:
      return {
        partner: "-",
        action: "Receive Badge from admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.ADMIN_REQUEST_DEDUCT_BADGE:
      return {
        partner: "-",
        action: "Deduct Badge by admins",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.REWARD_PAYMENT_BY_MISSION_SIGNUP_FOR_TOOTHREE:
      return {
        partner: "-",
        action: "Referral Mission 1",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.REWARD_PAYMENT_BY_MISSION_SIGNUP_FOR_TOOMICS:
      return {
        partner: "-",
        action: "Referral Mission 2",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    case ACTIVITY_SUBTYPE.REWARD_PAYMENT_BY_MISSION_FIRST_EARNING:
      return {
        partner: "-",
        action: "Referral Mission 3",
        asset: "-",
        toonCode: "-",
        episodeCode: "-",
      };

    default:
      return { partner: "-", action: "-", asset: "-", toonCode: "-", episodeCode: "-" };
      break;
  }
};

export const getTokenName = (tokenId?: string) => {
  if (tokenId === "0") {
    return "EP";
  } else if (tokenId === "1") {
    return "FLKZ";
  } else "";
};

export const getNftType = (nftType?: string) => {
  switch (nftType) {
    case "characters":
    case "character":
      return "Character";
    case "badge":
      return "Badge";
    case "equipment":
    case "equipments":
      return "Equipment";

    default:
      return "Character";
  }
};

export const getActionName = (action: TX_HISTORY_TYPE) => {
  switch (action) {
    case TX_HISTORY_TYPE.DEPOSIT_NFT:
    case TX_HISTORY_TYPE.DEPOSIT_TOKEN:
      return "Deposit";
    case TX_HISTORY_TYPE.WITHDRAW_NFT:
    case TX_HISTORY_TYPE.WITHDRAW_TOKEN:
      return "Withdraw";
    default:
      return "Claim";
  }
};

export const getTokenNameByAddress = (
  address: string,
  chainId: number,
  tokenType: "0" | "1" | null,
) => {
  if (tokenType) {
    return getTokenName(tokenType) || "";
  }

  switch (address?.toLowerCase()) {
    case TMG_ADDRESS[chainId]?.toLowerCase():
      return "FLKZ";
    // case TMR_ADDRESS[chainId]?.toLowerCase():
    //     return "EP";
    case NFT_BADGE_ADDRESS[chainId]?.toLowerCase():
      return "Badge";
    case NFT_CHARACTER_ADDRESS[chainId]?.toLowerCase():
      return "Character";
    case NFT_EQUIPMENT_ADDRESS[chainId]?.toLowerCase():
      return "Equipment";
    default:
      return "-";
  }
};

export const getAssetField = (record?: TUserWalletActivity): { shorten: string; full: string } => {
  if (!record)
    return {
      shorten: "-",
      full: "-",
    };
  if (record.amount) {
    return {
      shorten: `${shortenString(formatIntBalance(record.amount), 10, true)} ${getTokenNameByAddress(
        record.token_address || "",
        record.chain_id,
        record.token_type,
      )}`,
      full: `${formatIntBalance(record.amount)} ${getTokenNameByAddress(
        record.token_address || "",
        record.chain_id,
        record.token_type,
      )}`,
    };
  } else {
    if (record.type) {
      return {
        shorten: getTokenNameByAddress(
          record.collection_address || "",
          record.chain_id,
          record.token_type,
        ),
        full: record.nfts?.toString() || "",
      };
    }
    return {
      shorten: `${getNftType(JSON.parse(record?.nfts || "")?.[0].type)}`,
      full: `${JSON.parse(record.nfts || "")
        ?.map((item: { id: number }) => item.id)
        .join(", ")}`,
    };
  }
};
