export enum SettingGroup {
  UI_MENU = "ui_menu",
  ACCESS_PAGE = "access_page",
  IMAGE_ACCESS_PAGE = "image_access_page",
  LINK_TREE = "link_tree",
  LINK_TREE_WHITEPAPER = "link_tree_whitepaper",
  CONTENT_CLASSIFICATION = "content_classification",
  CONTENT_DATE = "content_date",
  SUPPORT_AUTO_REPLY = "support_auto_reply",
}

export enum STATUS {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

export enum ADULT_STATUS {
  TRUE = 2,
  FALSE = 3,
}

export enum TYPE_NOTIFICATION {
  SYSTEM = "system",
  USER = "user",
}

export enum ROLE_ADMIN {
  ADMIN = "admin",
  SUPPER_ADMIN = "super_admin",
}

export enum STATE_ON_OFF {
  ON = "on",
  OFF = "off",
}

export enum DISPLAY_TYPE {
  MAIN_BANNER_ADULT = "main_banner_adult",
  MAIN_BANNER_NONE_ADULT = "main_banner_none_adult",
  GENRE_DISPLAY = "genre_display",
  POPULAR_DISPLAY = "popular_display",
  DISPLAY = "display",
}

export enum PAYMENT_TYPE {
  FREE = "free",
  PAID = "paid",
}

export enum CONTENT_STATS_TAB {
  CONTENT_USAGE_STATS = "content_usage_stats",
  CONTENT_RANKING = "content_ranking",
}

export enum PURCHASE_TYPE {
  ALL = "all",
  FIRST_PURCHASE = "firstPurchase",
  RE_PURCHASE = "rePurchase",
  PAYMENT_ATTEMPT = "paymentAttempt",
}
export enum PRODUCT_TYPE {
  SUBSCRIPTION = "Subscription",
  COIN = "Coin",
}
export enum PLATFORM {
  PC = "pc",
  MOBILE = "mobile",
}
export enum PaymentMethod {
  PAYPAL = "paypal",
  STRIPE = "stripe", // Credit Card processing
  PAYVERSE = "payverse", // Payverse PG for recurring payments
}
export const PaymentMethodDisplayName = {
  [PaymentMethod.PAYPAL]: "PayPal",
  [PaymentMethod.STRIPE]: "Stripe",
  [PaymentMethod.PAYVERSE]: "Payverse",
} as const;

export enum PAYMENT_STATUS {
  NORMAL = "normal",
  SUCCESS = "success",
  CANCELLED = "cancelled",
  REFUNDED = "refunded",
  PENDING = "pending",
  FAILED = "failed",
  ABANDONED = "abandoned",
}

export enum CardType {
  VISA = "visa",
  MASTERCARD = "mastercard",
  AMERICAN_EXPRESS = "american_express",
  DISCOVER = "discover",
  JCB = "jcb",
  UNIONPAY = "unionpay",
}

export const CardTypeDisplayName = {
  [CardType.VISA]: "Visa",
  [CardType.MASTERCARD]: "Mastercard",
  [CardType.AMERICAN_EXPRESS]: "American Express",
  [CardType.DISCOVER]: "Discover",
  [CardType.JCB]: "JCB",
  [CardType.UNIONPAY]: "UnionPay",
} as const;

export enum SEARCH_BY {
  ID = "ID",
  REF = "REF",
  PURCHASE_IP = "purchaseIp",
  TRANSACTION_ID = "transactionId",
}
export enum COMICS_TYPE {
  ADULT = "adult",
  GENERAL = "general",
}
export enum DAY {
  MON = "Mon",
  TUE = "Tue",
  WED = "Wed",
  THU = "Thu",
  FRI = "Fri",
  SAT = "Sat",
  SUN = "Sun",
}
export enum SEARCH_TYPE {
  AUTHOR = "author",
  TITLE = "title",
}
export enum SERIES {
  ON_GOING = "ongoing",
  COMPLETED = "completed",
}
export enum LEGAL_TYPE {
  TERM_OF_USE = "terms_of_use",
  PRIVACY_POLICY = "privacy_policy",
  COOKIE_SETTINGS = "cookie_policy",
}

export enum EXCLUSIVENESS {
  SOLD_OUT = "sold_out",
  EXCLUSIVE = "exclusive",
  non_exclusive = "non_exclusive",
}
export enum PayMethod {
  PAYPAL_ACCOUNT = "paypal_account",
  CREDIT_CARD = "credit_card",
  DEBIT_CARD = "debit_card",
  UNKNOWN = "unknown",
}

export const PayPalPayMethodDisplayName = {
  [PayMethod.PAYPAL_ACCOUNT]: "PayPal Account",
  [PayMethod.CREDIT_CARD]: "Credit Card",
  [PayMethod.DEBIT_CARD]: "Debit Card",
  [PayMethod.UNKNOWN]: "Unknown",
} as const;

export enum EUserLoginWithSocial {
  GOOGLE = "google",
  FACEBOOK = "facebook",
  TWITTER = "twitter",
  LINE = "line",
  YAHOO = "yahoo",
  APPLE = "apple",
  NORMAL = "normal",
}

export enum TAB_DISPLAY_MANAGEMENT {
  ADULT = "adult",
  NON_ADULT = "non-Adult",
}
export enum SearchDateType {
  PURCHASE_DATE = "purchaseDate",
  SIGNUP_DATE = "signupDate",
  PAYMENT_ATTEMPT_DATE = "paymentAttemptDate",
  NEXT_BILLING_DATE = "nextBillingDate",
  REFUND_DATE = "refundDate",
}
