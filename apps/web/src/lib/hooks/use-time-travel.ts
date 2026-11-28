"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { deployment } from "@/lib/deployment";
import { GOVERNANCE } from "@/lib/constants";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/errors";
import { useI18n } from "@/lib/i18n";

const enabled =
  deployment.network === "anvil" && process.env.NEXT_PUBLIC_ALLOW_TIME_TRAVEL !== "false";

export function useTimeTravel() {
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useI18n();
  const [pending, setPending] = useState(false);

  const advance = useCallback(
    async (seconds = GOVERNANCE.defaultAdvanceSeconds) => {
      if (!publicClient) {
        toast({
          title: t("timeTravel.rpcTitle"),
          description: t("timeTravel.rpcDescription"),
          variant: "error",
        });
        return;
      }
      setPending(true);
      try {
        // Anvil-specific dev RPC methods are not part of viem's typed public EIP-1193 surface.
        await publicClient.request({
          method: "evm_increaseTime",
          params: [seconds],
        } as never);
        await publicClient.request({ method: "evm_mine", params: [] } as never);
        await queryClient.invalidateQueries();
        toast({
          title: t("timeTravel.toastTitle", { seconds }),
          description: t("timeTravel.toastDescription"),
          variant: "success",
        });
      } catch (error) {
        toast({
          title: t("timeTravel.errorTitle"),
          description: getErrorMessage(error, t),
          variant: "error",
        });
      } finally {
        setPending(false);
      }
    },
    [publicClient, queryClient, t, toast],
  );

  return { enabled, advance, pending };
}
