"use client";

import { getAddChainParams, type ChainKey } from "./chains";

export type EIP1193Provider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

/**
 * 请求钱包切换到指定链（若未添加则先 add 再 switch）
 */
export async function switchToChain(provider: EIP1193Provider, chainKey: ChainKey): Promise<void> {
  const params = getAddChainParams(chainKey);
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: params.chainId }],
    });
  } catch (err: unknown) {
    const message = err && typeof err === "object" && "message" in err ? String((err as { message: string }).message) : "";
    const needAdd =
      message.includes("Unrecognized chain") ||
      message.includes("chain not added") ||
      message.includes("not added") ||
      message.includes("Unknown chain");
    if (needAdd) {
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [params],
      });
      // 部分钱包 add 后不会自动切换，再执行一次 switch
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: params.chainId }],
      });
    } else {
      throw err;
    }
  }
}
