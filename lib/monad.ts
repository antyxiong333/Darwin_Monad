/**
 * Monad 链与支付代币配置
 * 支持主网 / 测试网，原生 MOD 及链上稳定币 (USDC、USDT)
 */

export const MONAD_MAINNET_CHAIN_ID = 143;
export const MONAD_MAINNET_CHAIN_ID_HEX = "0x8F";
export const MONAD_RPC_URL = "https://rpc.monad.xyz";
export const MONAD_TESTNET_RPC_URL = "https://testnet-rpc.monad.xyz";

/** 支付网络：仅 Monad 主网 / 测试网 用于支付 */
export type PaymentNetwork = "monad" | "monad-testnet";

/** 支付代币标识，与订单/服务 currency 字段一致 */
export type PaymentCurrency = "MOD" | "USDC" | "USDT";

export interface PaymentToken {
  symbol: PaymentCurrency;
  name: string;
  /** 原生币无 contractAddress */
  contractAddress?: `0x${string}`;
  decimals: number;
  isNative: boolean;
}

/** 主网代币配置 */
const MAINNET_TOKENS: Record<PaymentCurrency, PaymentToken> = {
  MOD: {
    symbol: "MOD",
    name: "Monad",
    decimals: 18,
    isNative: true,
  },
  USDC: {
    symbol: "USDC",
    name: "USD Coin",
    contractAddress: "0x754704Bc059F8C67012fEd69BC8A327a5aafb603" as `0x${string}`,
    decimals: 6,
    isNative: false,
  },
  USDT: {
    symbol: "USDT",
    name: "Tether USD",
    contractAddress: undefined as `0x${string}` | undefined,
    decimals: 6,
    isNative: false,
  },
};

/** 测试网代币配置（USDC 测试网合约） */
const TESTNET_TOKENS: Record<PaymentCurrency, PaymentToken> = {
  MOD: {
    symbol: "MOD",
    name: "Monad",
    decimals: 18,
    isNative: true,
  },
  USDC: {
    symbol: "USDC",
    name: "USD Coin",
    contractAddress: "0x534b2f3A21130d7a60830c2Df862319e593943A3" as `0x${string}`,
    decimals: 6,
    isNative: false,
  },
  USDT: {
    symbol: "USDT",
    name: "Tether USD",
    contractAddress: undefined as `0x${string}` | undefined,
    decimals: 6,
    isNative: false,
  },
};

/** 按支付网络获取代币配置 */
export function getPaymentTokens(network: PaymentNetwork): Record<PaymentCurrency, PaymentToken> {
  return network === "monad-testnet" ? TESTNET_TOKENS : MAINNET_TOKENS;
}

/** 兼容旧用法：主网代币列表 */
export const MONAD_PAYMENT_TOKENS = MAINNET_TOKENS;

/** 当前可用于支付的币种（按网络，含原生 MOD 与已配置合约的稳定币） */
export function getAvailablePaymentCurrencies(network: PaymentNetwork = "monad"): PaymentCurrency[] {
  const tokens = getPaymentTokens(network);
  return (["MOD", "USDC", "USDT"] as const).filter((c) => {
    const t = tokens[c];
    return t.isNative || (t.contractAddress && t.contractAddress !== "0x0000000000000000000000000000000000000000");
  });
}

export const PAYMENT_CURRENCIES: PaymentCurrency[] = ["MOD", "USDC", "USDT"];

/** 将人类可读金额转为最小单位 (wei / 10^decimals)，按网络取 decimals */
export function toPaymentUnits(amount: number, currency: PaymentCurrency, network: PaymentNetwork = "monad"): bigint {
  const token = getPaymentTokens(network)[currency];
  const factor = 10 ** token.decimals;
  return BigInt(Math.round(amount * factor));
}

/** 将最小单位转为人类可读金额 */
export function fromPaymentUnits(units: bigint, currency: PaymentCurrency, network: PaymentNetwork = "monad"): number {
  const token = getPaymentTokens(network)[currency];
  const factor = 10 ** token.decimals;
  return Number(units) / factor;
}

/** 支付网络选项（用于 UI） */
export const PAYMENT_NETWORK_OPTIONS: { value: PaymentNetwork; label: string }[] = [
  { value: "monad", label: "Monad 主网" },
  { value: "monad-testnet", label: "Monad 测试网" },
];

/**
 * 将服务标价统一为 USDC 等价金额（用于换算）
 * @param servicePrice 服务价格
 * @param serviceCurrency 服务标价币种（与 listing 一致）
 * @param modPriceUsd 1 MOD 的美元价格，用于 MOD ↔ USDC 换算
 */
export function getPriceInUsdc(
  servicePrice: number,
  serviceCurrency: string,
  modPriceUsd: number
): number {
  const price = Number(servicePrice);
  if (serviceCurrency === "USDC" || serviceCurrency === "USDT") return price;
  if (serviceCurrency === "MOD") return price * modPriceUsd;
  return price;
}

/**
 * 按支付币种换算应付金额（从 USDC 等价金额换算）
 * @param priceInUsdc 统一为 USDC 的金额
 * @param paymentCurrency 用户选择的支付币种
 * @param modPriceUsd 1 MOD 的美元价格
 */
export function getPaymentAmount(
  priceInUsdc: number,
  paymentCurrency: PaymentCurrency,
  modPriceUsd: number
): number {
  if (paymentCurrency === "USDC" || paymentCurrency === "USDT") return priceInUsdc;
  if (paymentCurrency === "MOD") return modPriceUsd > 0 ? priceInUsdc / modPriceUsd : priceInUsdc;
  return priceInUsdc;
}
