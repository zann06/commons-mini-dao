"use client";

import { FastForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTimeTravel } from "@/lib/hooks/use-time-travel";
import { GOVERNANCE } from "@/lib/constants";
import { useI18n } from "@/lib/i18n";

export function TimeTravelButton() {
  const { enabled, advance, pending } = useTimeTravel();
  const { t } = useI18n();
  if (!enabled) return null;

  const minutes = GOVERNANCE.defaultAdvanceSeconds / 60;

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => advance()}
      loading={pending}
      icon={<FastForward className="h-3.5 w-3.5" aria-hidden />}
      title={t("timeTravel.title", { seconds: GOVERNANCE.defaultAdvanceSeconds })}
      data-testid="advance-time"
    >
      <span className="hidden md:inline">{t("timeTravel.advance", { minutes })}</span>
      <span className="md:hidden">{t("timeTravel.advanceShort", { minutes })}</span>
    </Button>
  );
}
