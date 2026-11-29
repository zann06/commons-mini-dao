"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAccount, useConnect, useDisconnect, useSwitchChain, useWalletClient } from "wagmi";
import { createWalletClient, http, type WalletClient } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { anvilChain, walletTransportOptions } from "@/lib/wagmi";
import {
  DEMO_ACCOUNTS,
  DEMO_ACCOUNT_STORAGE_KEY,
  findDemoAccount,
  type DemoAccount,
} from "@/lib/demo-accounts";
import { rpcUrl } from "@/lib/deployment";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/toast";
import { useI18n } from "@/lib/i18n";
import type { HexAddress } from "@/types/governance";

type WalletMode = "none" | "injected" | "demo";

type WalletContextValue = {
  mode: WalletMode;
  address: HexAddress | undefined;
  chainId: number | undefined;
  walletClient: WalletClient | undefined;
  demoAccount: DemoAccount | undefined;
  demoAccounts: DemoAccount[];
  isConnected: boolean;
  isDemo: boolean;
  isConnecting: boolean;
  isSwitching: boolean;
  isWrongNetwork: boolean;
  injectedAvailable: boolean;
  mounted: boolean;
  connectInjected: () => Promise<void>;
  connectDemo: (key: string) => void;
  disconnect: () => void;
  switchToAnvil: () => Promise<void>;
  addAnvilChain: () => Promise<void>;
  label: string;
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  const [demoKey, setDemoKey] = useState<string | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);

  const {
    address: injectedAddress,
    chainId: injectedChainId,
    isConnected: injectedConnected,
  } = useAccount();
  const { connectors, connectAsync, isPending: isConnecting } = useConnect();
  const { disconnect: disconnectInjected } = useDisconnect();
  const { switchChainAsync } = useSwitchChain();
  const { data: injectedWalletClient } = useWalletClient();

  const injectedConnector = useMemo(
    () => connectors.find((connector) => connector.type === "injected") ?? connectors[0],
    [connectors],
  );

  useEffect(() => {
    setMounted(true);
    const stored = window.localStorage.getItem(DEMO_ACCOUNT_STORAGE_KEY);
    if (findDemoAccount(stored)) setDemoKey(stored);
  }, []);

  const demoAccount = useMemo(() => findDemoAccount(demoKey), [demoKey]);

  const demoWalletClient = useMemo(() => {
    if (!demoAccount) return undefined;
    return createWalletClient({
      account: privateKeyToAccount(demoAccount.privateKey),
      chain: anvilChain,
      transport: http(rpcUrl, walletTransportOptions),
    });
  }, [demoAccount]);

  const mode: WalletMode = demoAccount
    ? "demo"
    : injectedConnected && injectedAddress
      ? "injected"
      : "none";

  const address = demoAccount?.address ?? injectedAddress;
  const chainId = demoAccount ? anvilChain.id : injectedChainId;
  const walletClient = demoAccount ? demoWalletClient : injectedWalletClient;
  const isWrongNetwork =
    mode === "injected" && injectedChainId !== undefined && injectedChainId !== anvilChain.id;

  const connectInjected = useCallback(async () => {
    if (!injectedConnector) {
      toast({
        title: t("wallet.noWalletFound"),
        description: t("wallet.noWalletFoundDescription"),
        variant: "error",
      });
      return;
    }
    try {
      setDemoKey(null);
      window.localStorage.removeItem(DEMO_ACCOUNT_STORAGE_KEY);
      await connectAsync({ connector: injectedConnector });
      toast({ title: t("wallet.connected"), variant: "success" });
    } catch (error) {
      toast({
        title: t("wallet.connectFailed"),
        description: getErrorMessage(error, t),
        variant: "error",
      });
    }
  }, [connectAsync, injectedConnector, t, toast]);

  const connectDemo = useCallback(
    (key: string) => {
      const account = findDemoAccount(key);
      if (!account) return;
      if (injectedConnected) disconnectInjected();
      setDemoKey(key);
      window.localStorage.setItem(DEMO_ACCOUNT_STORAGE_KEY, key);
      toast({
        title: t("wallet.connectedAs", { label: account.label }),
        description: t("wallet.demoSignerNote"),
        variant: "success",
      });
    },
    [disconnectInjected, injectedConnected, t, toast],
  );

  const disconnect = useCallback(() => {
    if (demoAccount) {
      setDemoKey(null);
      window.localStorage.removeItem(DEMO_ACCOUNT_STORAGE_KEY);
    }
    if (injectedConnected) disconnectInjected();
    toast({ title: t("wallet.disconnected") });
  }, [demoAccount, disconnectInjected, injectedConnected, t, toast]);

  const addAnvilChain = useCallback(async () => {
    const ethereum = (
      window as unknown as { ethereum?: { request: (args: unknown) => Promise<unknown> } }
    ).ethereum;
    if (!ethereum) {
      toast({
        title: t("wallet.noWalletFound"),
        description: t("wallet.noInjectedDescription"),
        variant: "error",
      });
      return;
    }
    try {
      await ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: `0x${anvilChain.id.toString(16)}`,
            chainName: anvilChain.name,
            nativeCurrency: anvilChain.nativeCurrency,
            rpcUrls: [rpcUrl],
          },
        ],
      });
      toast({ title: t("wallet.chainAdded"), variant: "success" });
    } catch (error) {
      toast({
        title: t("wallet.chainAddFailed"),
        description: getErrorMessage(error, t),
        variant: "error",
      });
    }
  }, [t, toast]);

  const switchToAnvil = useCallback(async () => {
    setIsSwitching(true);
    try {
      await switchChainAsync({ chainId: anvilChain.id });
      toast({ title: t("wallet.switched"), variant: "success" });
    } catch {
      toast({
        title: t("wallet.switchFailed"),
        description: t("wallet.switchHint"),
        variant: "error",
      });
    } finally {
      setIsSwitching(false);
    }
  }, [switchChainAsync, t, toast]);

  const label =
    demoAccount?.label ??
    (injectedConnected ? t("wallet.browserWallet") : t("wallet.notConnected"));

  const value: WalletContextValue = {
    mode,
    address: address as HexAddress | undefined,
    chainId,
    walletClient,
    demoAccount,
    demoAccounts: DEMO_ACCOUNTS,
    isConnected: Boolean(address),
    isDemo: mode === "demo",
    isConnecting,
    isSwitching,
    isWrongNetwork,
    injectedAvailable: Boolean(injectedConnector),
    mounted,
    connectInjected,
    connectDemo,
    disconnect,
    switchToAnvil,
    addAnvilChain,
    label,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used inside WalletProvider");
  return context;
}
