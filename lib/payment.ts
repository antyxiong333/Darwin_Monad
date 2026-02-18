"use client";

import {
  createWalletClient,
  custom,
  encodeFunctionData,
  parseAbi,
  type Address,
  type Hash,
} from "viem";
import { sendTransaction } from "viem/actions";
import { monad, monadTestnet } from "./monad-chain";
import { switchToChain } from "./network-switch";
import { getPaymentTokens, toPaymentUnits, type PaymentCurrency, type PaymentNetwork } from "./monad";

const ERC20_ABI = parseAbi([
  "function transfer(address to, uint256 amount) returns (bool)",
]);

export type EIP1193Provider = { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> };

export interface SendPaymentParams {
  /** EIP-1193 provider，通常为 window.ethereum 或 Dynamic 连接器提供 */
  provider: EIP1193Provider;
  /** 付款方地址 */
  fromAddress: Address;
  /** 收款方地址（卖家或托管地址） */
  toAddress: Address;
  /** 金额（人类可读，如 100） */
  amount: number;
  /** 支付币种 */
  currency: PaymentCurrency;
  /** 支付网络：Monad 主网 或 Monad 测试网 */
  paymentNetwork?: PaymentNetwork;
}

/** 请求钱包切换到指定 Monad 网络（支付前调用） */
export async function ensureMonadChain(provider: EIP1193Provider, paymentNetwork: PaymentNetwork = "monad"): Promise<void> {
  await switchToChain(provider as EIP1193Provider, paymentNetwork);
}

/**
 * 在 Monad 主网或测试网上发送支付：原生 MOD 或 ERC20 稳定币
 * @returns 交易哈希
 */
export async function sendPayment(params: SendPaymentParams): Promise<Hash> {
  const { provider, fromAddress, toAddress, amount, currency, paymentNetwork = "monad" } = params;

  const tokens = getPaymentTokens(paymentNetwork);
  const token = tokens[currency];
  if (!token) {
    throw new Error(`Unsupported payment currency: ${currency}`);
  }

  if (!token.isNative && (!token.contractAddress || token.contractAddress === "0x0000000000000000000000000000000000000000")) {
    throw new Error(`Token ${currency} is not yet supported on this network`);
  }

  const units = toPaymentUnits(amount, currency, paymentNetwork);
  const chain = paymentNetwork === "monad-testnet" ? monadTestnet : monad;

  await ensureMonadChain(provider, paymentNetwork);

  const walletClient = createWalletClient({
    account: fromAddress as Address,
    chain,
    transport: custom(provider as EIP1193Provider),
  });

  if (token.isNative) {
    const hash = await sendTransaction(walletClient, {
      account: fromAddress,
      to: toAddress,
      value: units,
      chain,
    });
    return hash;
  }

  const data = encodeFunctionData({
    abi: ERC20_ABI,
    functionName: "transfer",
    args: [toAddress, units],
  });
  const hash = await sendTransaction(walletClient, {
    account: fromAddress,
    to: token.contractAddress!,
    data,
    chain,
  });
  return hash;
}
