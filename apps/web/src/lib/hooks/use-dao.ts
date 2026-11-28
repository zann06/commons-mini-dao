"use client";

import { useReadContracts } from "wagmi";
import { governorAbi, tokenAbi } from "@/generated/abis";
import { contracts, isDeploymentConfigured } from "@/lib/deployment";
import type { DaoInfo, HexAddress } from "@/types/governance";

const daoContracts = [
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "daoName",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "daoDescription",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "token",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "treasury",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "quorumBps",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "approvalThresholdBps",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "executionDelay",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "minVotingDuration",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "maxVotingDuration",
  },
  {
    address: contracts.governor,
    abi: governorAbi,
    functionName: "proposalCount",
  },
  {
    address: contracts.token,
    abi: tokenAbi,
    functionName: "name",
  },
  {
    address: contracts.token,
    abi: tokenAbi,
    functionName: "symbol",
  },
  {
    address: contracts.token,
    abi: tokenAbi,
    functionName: "decimals",
  },
  {
    address: contracts.token,
    abi: tokenAbi,
    functionName: "totalSupply",
  },
] as const;

export function useDao() {
  const query = useReadContracts({
    contracts: daoContracts,
    allowFailure: false,
    query: {
      enabled: isDeploymentConfigured,
      refetchInterval: 6000,
    },
  });

  const data = query.data;
  const dao: DaoInfo | undefined = data
    ? {
        name: data[0] as string,
        description: data[1] as string,
        tokenAddress: data[2] as HexAddress,
        treasuryAddress: data[3] as HexAddress,
        quorumBps: data[4] as bigint,
        approvalThresholdBps: data[5] as bigint,
        executionDelay: data[6] as bigint,
        minVotingDuration: data[7] as bigint,
        maxVotingDuration: data[8] as bigint,
        proposalCount: data[9] as bigint,
        tokenName: data[10] as string,
        tokenSymbol: data[11] as string,
        tokenDecimals: Number(data[12] as number),
        totalSupply: data[13] as bigint,
      }
    : undefined;

  return {
    dao,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
