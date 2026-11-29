"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Gavel,
  Landmark,
  Lock,
  ShieldCheck,
  Users,
  Vote,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CommandBlock } from "@/components/ui/command-block";
import { Address } from "@/components/ui/hash";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { deployment, isDeploymentConfigured } from "@/lib/deployment";
import { useI18n, type TranslationKey } from "@/lib/i18n";

const TOC: Array<{ id: string; labelKey: TranslationKey }> = [
  { id: "overview", labelKey: "docs.tocOverview" },
  { id: "quickstart", labelKey: "docs.tocQuickstart" },
  { id: "walkthrough", labelKey: "docs.tocWalkthrough" },
  { id: "rules", labelKey: "docs.tocRules" },
  { id: "elections", labelKey: "docs.tocElections" },
  { id: "contracts", labelKey: "docs.tocContracts" },
  { id: "testing", labelKey: "docs.tocTesting" },
  { id: "security", labelKey: "docs.tocSecurity" },
  { id: "troubleshooting", labelKey: "docs.tocTroubleshooting" },
];

const WALKTHROUGH_KEYS: TranslationKey[] = [
  "docs.walkthroughStep1",
  "docs.walkthroughStep2",
  "docs.walkthroughStep3",
  "docs.walkthroughStep4",
  "docs.walkthroughStep5",
  "docs.walkthroughStep6",
  "docs.walkthroughStep7",
  "docs.walkthroughStep8",
  "docs.walkthroughStep9",
  "docs.walkthroughStep10",
];

const SECURITY_KEYS: TranslationKey[] = [
  "docs.security1",
  "docs.security2",
  "docs.security3",
  "docs.security4",
  "docs.security5",
  "docs.security6",
  "docs.security7",
  "docs.security8",
  "docs.security9",
  "docs.security10",
];

export function DocsView() {
  const { t } = useI18n();

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("docs.eyebrow")}
        title={t("docs.title")}
        description={t("docs.lede")}
      />

      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader title={t("docs.onThisPage")} />
            <nav className="p-2" aria-label={t("docs.sectionsLabel")}>
              {TOC.map((item, index) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="flex items-baseline gap-2.5 rounded-sm px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-elevated hover:text-ink"
                >
                  <span className="font-mono text-[8px] tabular-nums tracking-[0.08em] text-civic/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{t(item.labelKey)}</span>
                </a>
              ))}
            </nav>
          </Card>
        </aside>

        <div className="min-w-0 space-y-6">
          <section id="overview" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocOverview")}
                title={t("docs.overviewTitle")}
                description={t("docs.overviewDescription")}
                action={<Badge variant="violet">{t("docs.localFirst")}</Badge>}
              />
              <CardContent className="space-y-3 text-sm leading-relaxed text-text-secondary">
                <p>{t("docs.overviewBody")}</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Feature
                    icon={<FileText className="h-4 w-4" />}
                    title={t("docs.featureProposals")}
                    body={t("docs.featureProposalsBody")}
                  />
                  <Feature
                    icon={<Vote className="h-4 w-4" />}
                    title={t("docs.featureSnapshot")}
                    body={t("docs.featureSnapshotBody")}
                  />
                  <Feature
                    icon={<Gavel className="h-4 w-4" />}
                    title={t("docs.featureExecution")}
                    body={t("docs.featureExecutionBody")}
                  />
                  <Feature
                    icon={<Users className="h-4 w-4" />}
                    title={t("docs.featureElections")}
                    body={t("docs.featureElectionsBody")}
                  />
                </div>
                <p className="rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] p-3 text-xs text-warning">
                  {t("docs.auditWarning")}
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="quickstart" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocQuickstart")}
                title={t("docs.quickstartTitle")}
                description={t("docs.quickstartDescription")}
              />
              <CardContent className="space-y-4 text-sm leading-relaxed text-text-secondary">
                <CommandBlock
                  title={t("docs.freshClone")}
                  commands={["npm install", "npm run demo", "open http://127.0.0.1:3000"]}
                />
                <p>
                  <span className="mono text-ink">npm run demo</span> {t("docs.quickstartBody")}
                </p>
                <p>{t("docs.separateTerminals")}</p>
                <CommandBlock
                  title={t("docs.separateTerminalsTitle")}
                  commands={["npm run chain", "npm run deploy:local", "npm run dev"]}
                />
                <p>
                  {t("docs.resetPre")} <span className="mono text-ink">npm run demo</span>{" "}
                  {t("docs.resetPost")}
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="walkthrough" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocWalkthrough")}
                title={t("docs.walkthroughTitle")}
                description={t("docs.walkthroughDescription")}
              />
              <CardContent className="space-y-4 text-sm leading-relaxed text-text-secondary">
                <ol className="space-y-3">
                  {WALKTHROUGH_KEYS.map((key, index) => (
                    <li key={key} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-ink/40 bg-elevated text-[10px] font-semibold text-ink">
                        {index + 1}
                      </span>
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ol>

                <div className="overflow-hidden rounded-sm border-[1.5px] border-ink/40">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-elevated/60 text-[10px] uppercase tracking-[0.12em] text-text-secondary">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t("docs.tableAccount")}</th>
                        <th className="px-3 py-2 font-medium">{t("docs.tableSeeded")}</th>
                        <th className="px-3 py-2 font-medium">{t("docs.tableRole")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/15">
                      {[
                        ["Alice", "100", "docs.roleAlice"],
                        ["Bob", "60", "docs.roleBob"],
                        ["Charlie", "40", "docs.roleCharlie"],
                        ["Dave", "0", "docs.roleDave"],
                      ].map(([name, tokens, roleKey]) => (
                        <tr key={name}>
                          <td className="px-3 py-2 font-medium text-ink">{name}</td>
                          <td className="mono px-3 py-2 text-ink">{tokens}</td>
                          <td className="px-3 py-2 text-text-secondary">
                            {t(roleKey as TranslationKey)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p>{t("docs.walkthroughMath")}</p>
              </CardContent>
            </Card>
          </section>

          <section id="rules" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocRules")}
                title={t("docs.rulesTitle")}
                description={t("docs.rulesDescription")}
              />
              <CardContent className="space-y-4 text-sm leading-relaxed text-text-secondary">
                <Rule icon={<Clock3 className="h-4 w-4" />} title={t("docs.ruleSnapshotTitle")}>
                  {t("docs.ruleSnapshotBodyPre")}{" "}
                  <span className="mono text-ink">block.number − 1</span>{" "}
                  {t("docs.ruleSnapshotBodyMid")}{" "}
                  <span className="mono text-ink">getPastVotes(voter, snapshotBlock)</span>
                  {t("docs.ruleSnapshotBodyPost")}
                </Rule>
                <Rule icon={<Users className="h-4 w-4" />} title={t("docs.ruleQuorumTitle")}>
                  {t("docs.ruleQuorumBodyPre")}{" "}
                  <span className="mono text-ink">snapshot total supply × quorumBps ÷ 10,000</span>.{" "}
                  {t("docs.ruleQuorumBodyPost")}
                </Rule>
                <Rule icon={<Vote className="h-4 w-4" />} title={t("docs.ruleApprovalTitle")}>
                  {t("docs.ruleApprovalBody")}
                </Rule>
                <Rule icon={<Lock className="h-4 w-4" />} title={t("docs.ruleTimelockTitle")}>
                  {t("docs.ruleTimelockBodyPre")}{" "}
                  <span className="mono text-ink">executionDelay</span>{" "}
                  {t("docs.ruleTimelockBodyPost")}
                </Rule>
                <Rule icon={<ShieldCheck className="h-4 w-4" />} title={t("docs.ruleOnceTitle")}>
                  {t("docs.ruleOnceBody")}
                </Rule>
                <Rule icon={<Landmark className="h-4 w-4" />} title={t("docs.ruleActionsTitle")}>
                  <span className="mono text-ink">Signal</span> {t("docs.ruleActionsBodyPre")}{" "}
                  <span className="mono text-ink">TreasuryGrant</span>{" "}
                  {t("docs.ruleActionsBodyMid")} {t("docs.ruleActionsBodyPost")}
                </Rule>
              </CardContent>
            </Card>
          </section>

          <section id="elections" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocElections")}
                title={t("docs.electionsTitle")}
                description={t("docs.electionsDescription")}
                action={<Badge variant="violet">CommonsElection.sol</Badge>}
              />
              <CardContent className="space-y-4 text-sm leading-relaxed text-text-secondary">
                <p>{t("docs.electionsBody")}</p>
                <Rule icon={<Clock3 className="h-4 w-4" />} title={t("docs.electionSnapshotTitle")}>
                  {t("docs.electionSnapshotBodyPre")}{" "}
                  <span className="mono text-ink">block.number − 1</span>{" "}
                  {t("docs.electionSnapshotBodyMid")}{" "}
                  <span className="mono text-ink">getPastVotes(voter, snapshotBlock)</span>
                  {t("docs.electionSnapshotBodyPost")}
                </Rule>
                <Rule icon={<Users className="h-4 w-4" />} title={t("docs.electionPluralityTitle")}>
                  {t("docs.electionPluralityBody")}
                </Rule>
                <Rule icon={<Lock className="h-4 w-4" />} title={t("docs.electionSealedTitle")}>
                  <span className="mono text-ink">tally()</span> {t("docs.electionSealedBodyMid")}{" "}
                  <span className="mono text-ink">ResultsSealed</span>{" "}
                  {t("docs.electionSealedBodyPost")}
                </Rule>
                <Rule icon={<Vote className="h-4 w-4" />} title={t("docs.electionQuorumTitle")}>
                  {t("docs.electionQuorumBodyPre")}{" "}
                  <span className="mono text-ink">snapshot total supply × quorumBps ÷ 10,000</span>{" "}
                  {t("docs.electionQuorumBodyPost")}
                </Rule>
                <Rule icon={<Gavel className="h-4 w-4" />} title={t("docs.electionFinalizeTitle")}>
                  {t("docs.electionFinalizeBodyPre")}{" "}
                  <span className="mono text-ink">finalize()</span>
                  {t("docs.electionFinalizeBodyPost")}
                </Rule>
                <Rule
                  icon={<ShieldCheck className="h-4 w-4" />}
                  title={t("docs.electionCreationTitle")}
                >
                  {t("docs.electionCreationBody")}
                </Rule>
                <div className="overflow-hidden rounded-sm border-[1.5px] border-ink/40">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-elevated/60 text-[10px] uppercase tracking-[0.12em] text-text-secondary">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t("docs.seededElection")}</th>
                        <th className="px-3 py-2 font-medium">{t("docs.value")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/15">
                      {[
                        ["docs.seededTitle", "President of the Student Body 2026"],
                        ["docs.seededCandidates", "Alice Tan, Bob Ramirez, Charlie Okafor"],
                        ["docs.seededWindow", null],
                        ["docs.seededQuorum", null],
                        ["docs.seededRule", null],
                      ].map(([labelKey, rawValue]) => (
                        <tr key={labelKey as string}>
                          <td className="px-3 py-2 text-text-secondary">
                            {t(labelKey as TranslationKey)}
                          </td>
                          <td className="px-3 py-2 text-ink">
                            {rawValue ?? t(`${labelKey}Value` as TranslationKey)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="rounded-sm border-[1.5px] border-warning/45 bg-warning/[0.06] p-3 text-xs text-warning">
                  {t("docs.seededElectionNote")}
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="contracts" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocContracts")}
                title={t("docs.contractsTitle")}
                description={t("docs.contractsDescription")}
                action={
                  <Badge variant={isDeploymentConfigured ? "success" : "warning"}>
                    {isDeploymentConfigured ? t("common.deployed") : t("common.notDeployed")}
                  </Badge>
                }
              />
              <CardContent className="space-y-3 text-xs">
                {isDeploymentConfigured ? (
                  <>
                    <ContractRow label="CommonsGovernor" address={deployment.contracts.governor} />
                    <ContractRow label="CommonsToken" address={deployment.contracts.token} />
                    <ContractRow label="MockTreasury" address={deployment.contracts.treasury} />
                    {deployment.contracts.election ? (
                      <ContractRow
                        label="CommonsElection"
                        address={deployment.contracts.election}
                      />
                    ) : null}
                    <div className="flex items-center justify-between gap-3 border-t border-ink/15 pt-3">
                      <span className="text-text-secondary">{t("common.network")}</span>
                      <span className="text-ink">
                        {deployment.chainName} · {t("common.chain")} {deployment.chainId}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-text-secondary">{t("common.deployed")}</span>
                      <span className="text-ink">
                        {deployment.deployedAt
                          ? new Date(deployment.deployedAt)
                              .toISOString()
                              .replace("T", " ")
                              .slice(0, 19)
                          : "—"}{" "}
                        UTC
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="text-text-secondary">
                    {t("docs.deployHintPre")}{" "}
                    <span className="mono text-ink">npm run deploy:local</span>{" "}
                    {t("docs.deployHintPost")}
                  </p>
                )}
                <p className="border-t border-ink/15 pt-3 leading-relaxed text-text-secondary">
                  {t("docs.contractsBody")}
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="testing" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocTesting")}
                title={t("docs.testingTitle")}
                description={t("docs.testingDescription")}
              />
              <CardContent className="space-y-4 text-sm leading-relaxed text-text-secondary">
                <CommandBlock
                  title={t("docs.testCommands")}
                  commands={[
                    "npm run contracts:test",
                    "npm run test:web",
                    "npm run test:e2e",
                    "npm run demo:verify",
                    "npm run typecheck && npm run lint && npm run build",
                  ]}
                />
                <p>{t("docs.testingBody1")}</p>
                <p>{t("docs.testingBody2")}</p>
                <p>
                  <span className="mono text-ink">npm run demo:verify</span>{" "}
                  {t("docs.testingBody3Post")}
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="security" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocSecurity")}
                title={t("docs.securityTitle")}
                action={<AlertTriangle className="h-4 w-4 text-warning" aria-hidden />}
              />
              <CardContent className="space-y-3 text-sm leading-relaxed text-text-secondary">
                <ul className="space-y-2">
                  {SECURITY_KEYS.map((key) => (
                    <li key={key} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {t(key)}
                    </li>
                  ))}
                </ul>
                <p className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3 text-xs">
                  {t("docs.securityNotePre")} <span className="mono text-ink">SECURITY.md</span>{" "}
                  {t("docs.securityNotePost")}
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="troubleshooting" className="scroll-mt-24">
            <Card>
              <CardHeader
                eyebrow={t("docs.tocTroubleshooting")}
                title={t("docs.troubleshootingTitle")}
                description={t("docs.troubleshootingDescription")}
              />
              <CardContent className="space-y-3 text-sm leading-relaxed text-text-secondary">
                <Trouble title={t("docs.trouble1Title")}>
                  {t("docs.trouble1BodyPre")} <span className="mono text-ink">npm run chain</span>{" "}
                  {t("docs.trouble1BodyMid")} <span className="mono text-ink">npm run demo</span>
                  {t("docs.trouble1BodyPost")}
                </Trouble>
                <Trouble title={t("docs.trouble2Title")}>{t("docs.trouble2Body")}</Trouble>
                <Trouble title={t("docs.trouble3Title")}>{t("docs.trouble3Body")}</Trouble>
                <Trouble title={t("docs.trouble4Title")}>{t("docs.trouble4Body")}</Trouble>
                <Trouble title={t("docs.trouble5Title")}>{t("docs.trouble5Body")}</Trouble>
                <Trouble title={t("docs.trouble6Title")}>
                  {t("docs.trouble6BodyPre")} <span className="mono text-ink">tally()</span>{" "}
                  {t("docs.trouble6BodyMid")} <span className="mono text-ink">ResultsSealed</span>{" "}
                  {t("docs.trouble6BodyPost")}
                </Trouble>
                <Trouble title={t("docs.trouble7Title")}>{t("docs.trouble7Body")}</Trouble>
                <Trouble title={t("docs.trouble8Title")}>{t("docs.trouble8Body")}</Trouble>
              </CardContent>
            </Card>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border-[1.5px] border-primary/40 bg-primary/[0.05] p-5">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-ink">
                <BookOpen className="h-4 w-4 text-primary" aria-hidden />
                {t("docs.ctaTitle")}
              </p>
              <p className="mt-1 text-xs text-text-secondary">{t("docs.ctaBody")}</p>
            </div>
            <div className="flex gap-2">
              <ButtonLink href="/dashboard">{t("docs.ctaDashboard")}</ButtonLink>
              <ButtonLink href="/elections" variant="secondary">
                {t("docs.ctaElections")}
              </ButtonLink>
            </div>
          </div>

          <p className="pb-4 text-[11px] text-text-secondary">
            {t("docs.sourceNotePre")} <span className="mono text-ink">docs/ARCHITECTURE.md</span>
            {t("docs.sourceNoteMid")}{" "}
            <span className="mono text-ink">docs/SMART_CONTRACT_SPEC.md</span>
            {t("docs.sourceNoteMid")} <span className="mono text-ink">docs/SECURITY.md</span>{" "}
            {t("docs.sourceNotePost")}
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3">
      <span className="text-primary">{icon}</span>
      <p className="mt-1.5 text-xs font-medium text-ink">{title}</p>
      <p className="mt-0.5 text-[11px] text-text-secondary">{body}</p>
    </div>
  );
}

function Rule({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 border-b border-ink/15 pb-3 last:border-0 last:pb-0">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{children}</p>
      </div>
    </div>
  );
}

function ContractRow({ label, address }: { label: string; address: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-text-secondary">{label}</span>
      <Address address={address} chars={6} />
    </div>
  );
}

function Trouble({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-sm border-[1.5px] border-ink/25 bg-background/60 p-3">
      <p className="text-xs font-medium text-ink">{title}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">{children}</p>
    </div>
  );
}
