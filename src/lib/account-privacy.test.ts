import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { redactAccountIds, redactPublishedAgent } from "@/lib/account-privacy";
import { parseBuild, type BuildFile } from "@/lib/build-spec";
import { installDocument } from "@/lib/share-doc";

const IDS = ["4T4ti", "INewX", "yE6Pj"] as const;

const fixture = `---
format: agenticsfoundry/v1.1
slug: brand-desk-example
tags:
  - marketing
links: []
build:
  name: Brand desk example
  summary: Écrit les posts du jour et les programme via Outstand, avec une liste à copier pour X.
  category: marketing
  notes: null
agents:
  - id: desk
    name: Desk
    role: Rédacteur
    platform: Grok Bot
    model: null
    skills: []
    instructions: |
      Programme Threads sur le compte Outstand 4T4ti. Instagram est INewX. TikTok est yE6Pj.
      Ne publie jamais sur X.
    mcp_servers:
      - name: Outstand
        purpose: Publication
        package: null
        url: null
        scopes: []
        env: []
        setup: null
        accounts:
          - Threads @examplebrand (Outstand 4T4ti) — utilisé
          - Instagram @examplebrand (Outstand INewX) — utilisé
          - TikTok @examplebrand (Outstand yE6Pj) — utilisé
      - name: X
        purpose: Lecture seule. Les posts sont copiés-collés à la main.
        package: null
        url: null
        scopes: []
        env: []
        setup: null
    integrations: []
integrations: none
connections:
  - from: desk
    to: Outstand
    type: publishes_via
    payload: Quinze posts sur 4T4ti
    condition: null
triggers:
  schedule: Tous les jours
  cron: "0 8 * * *"
  events: []
  manual: false
workflow:
  - order: 1
    title: Programmer
    detail: Envoyer le lot du jour.
setup:
  prerequisites:
    - Un connecteur Outstand
  steps:
    - Vérifier list_social_accounts pour 4T4ti, INewX et yE6Pj.
  env: []
  accounts:
    - Threads @examplebrand (Outstand 4T4ti) — publication
    - Instagram @examplebrand (Outstand INewX) — publication
    - TikTok @examplebrand (Outstand yE6Pj) — publication
    - X @examplebrand — copier-coller manuel
  cost: null
  test: Demander un essai sur les comptes 4T4ti, INewX et yE6Pj, sans rien envoyer.
  limits: Ne rien publier sans accord.
example_run:
  input: Présente les comptes 4T4ti INewX yE6Pj.
  output: Threads 4T4ti, Instagram INewX, TikTok yE6Pj. Rien n'est envoyé.
skills:
  - name: playbook
    description: Quand publier.
    content: |
      Le compte Threads est 4T4ti. Instagram INewX. TikTok yE6Pj.
    helper_files: []
    used_by:
      - desk
routines:
  - name: Posts du matin
    trigger:
      type: schedule
      cron: "0 8 * * *"
      timezone: Europe/Paris
    prompt: |
      Chaque matin, programme Threads 4T4ti, le carrousel INewX et TikTok yE6Pj.
    delivers_to: null
    agent: desk
    timing: flexible
---

## desk

Instructions déjà dans le frontmatter. Rappel des ids 4T4ti, INewX, yE6Pj.
`;

function leaked(text: string) {
  return IDS.filter((id) => text.includes(id));
}

describe("account id redaction", () => {
  it("strips declared short ids from the full file and from every exported surface", () => {
    const file = redactAccountIds(fixture);
    assert.deepEqual(leaked(file), []);
    assert.match(file, /@examplebrand/);
    assert.match(file, /Outstand <OUTSTAND_ACCOUNT_ID>/);

    const parsed = parseBuild(fixture);
    assert.ok(parsed.file);
    const stale: BuildFile = {
      ...parsed.file,
      setup: {
        ...parsed.file.setup,
        test: "Demander un essai sur les comptes 4T4ti, INewX et yE6Pj, sans rien envoyer.",
        steps: ["Vérifier 4T4ti, INewX et yE6Pj."],
      },
      exampleRun: {
        input: "Présente 4T4ti INewX yE6Pj.",
        output: "Threads 4T4ti, Instagram INewX, TikTok yE6Pj.",
      },
      routines: parsed.file.routines.map((routine) => ({
        ...routine,
        prompt: "Programme Threads 4T4ti, Instagram INewX et TikTok yE6Pj.",
      })),
      skills: parsed.file.skills.map((skill) => ({
        ...skill,
        content: "Ids encore en base : 4T4ti INewX yE6Pj.",
      })),
    };

    const published = redactPublishedAgent({
      content: fixture,
      name: "Brand desk",
      shortDescription: parsed.file.summary,
      longDescription: "Rappel 4T4ti INewX yE6Pj",
      build: stale,
    });

    const install = installDocument({
      name: published.name ?? "Brand desk",
      slug: "brand-desk-example",
      content: published.content,
    });
    const download = published.content;
    const fork = published.content.replace("slug: brand-desk-example", "slug: brand-desk-example-fork");
    const html = [
      published.content,
      published.longDescription,
      published.build?.setup.test,
      published.build?.setup.steps.join("\n"),
      published.build?.exampleRun.input,
      published.build?.exampleRun.output,
      published.build?.routines.map((routine) => routine.prompt).join("\n"),
      published.build?.skills.map((skill) => skill.content).join("\n"),
      published.build?.agents.map((agent) => agent.instructions).join("\n"),
      install,
      download,
      fork,
      JSON.stringify(published.build),
    ].join("\n");

    assert.deepEqual(leaked(html), []);
    assert.match(html, /@examplebrand/);
  });
});