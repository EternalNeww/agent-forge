"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { publishAgent, uploadAgentConfig } from "@/app/actions/agents";
import { AgentDetail } from "@/components/agents/agent-detail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Agent, Profile, ToolType } from "@/lib/data/types";
import { slugify } from "@/lib/format";
import {
  agentFormSchema,
  emptyAgentForm,
  parseAgentConfig,
  type AgentFormValues,
} from "@/lib/validation/agent";

const previewAuthor: Profile = {
  id: "00000000-0000-4000-8000-000000000000",
  username: "vous",
  avatarUrl: null,
  githubId: null,
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive">{message}</p>;
}

function ChipEditor({
  label,
  hint,
  placeholder,
  values,
  onChange,
  error,
}: {
  label: string;
  hint: string;
  placeholder: string;
  values: string[];
  onChange: (values: string[]) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const next = draft.trim();
    if (!next || values.some((value) => value.toLowerCase() === next.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...values, next]);
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={add}>
          Ajouter
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((value) => (
          <Badge key={value} variant="secondary" className="gap-1">
            {value}
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground"
              aria-label={`Retirer ${value}`}
              onClick={() => onChange(values.filter((item) => item !== value))}
            >
              ×
            </button>
          </Badge>
        ))}
      </div>
      <FieldError message={error} />
    </div>
  );
}

export function PublishForm({
  configured,
  initial,
  parentName,
  parentSlug,
  authorName,
}: {
  configured: boolean;
  initial?: AgentFormValues;
  parentName?: string | null;
  parentSlug?: string | null;
  authorName?: string | null;
}) {
  const router = useRouter();
  const slugTouched = useRef(Boolean(initial?.slug));
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [configFile, setConfigFile] = useState<File | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const form = useForm<AgentFormValues>({
    resolver: zodResolver(agentFormSchema),
    defaultValues: initial ?? emptyAgentForm,
    mode: "onSubmit",
  });

  const tools = useFieldArray({ control: form.control, name: "tools" });
  const watched = useWatch({ control: form.control });
  const values: AgentFormValues = {
    ...emptyAgentForm,
    ...watched,
    models: watched.models ?? [],
    tools: (watched.tools ?? emptyAgentForm.tools).map((tool) => ({
      name: tool?.name ?? "",
      type: tool?.type ?? "mcp",
      description: tool?.description ?? "",
    })),
    tags: watched.tags ?? [],
    parentId: watched.parentId ?? null,
    name: watched.name ?? "",
    slug: watched.slug ?? "",
    shortDescription: watched.shortDescription ?? "",
    longDescription: watched.longDescription ?? "",
    useCase: watched.useCase ?? "",
    configUrl: watched.configUrl ?? "",
    version: watched.version ?? "0.1.0",
  };

  const previewAgent: Agent = (() => {
    const now = new Date().toISOString();
    return {
      id: "preview",
      slug: values.slug || "apercu",
      name: values.name || "Nouvel agent",
      shortDescription: values.shortDescription || "La description courte apparaîtra ici.",
      longDescription: values.longDescription || "La description longue, en Markdown, apparaîtra ici.",
      useCase: values.useCase || "Le cas d'usage apparaîtra ici.",
      models: values.models.length ? values.models : ["modèle"],
      tools: values.tools.filter((tool) => tool.name || tool.description).length
        ? values.tools.filter((tool) => tool.name || tool.description)
        : [{ name: "outil", type: "mcp" as ToolType, description: "Description de l'outil" }],
      configUrl: values.configUrl || null,
      authorId: previewAuthor.id,
      author: { ...previewAuthor, username: authorName || previewAuthor.username },
      tags: values.tags.length ? values.tags : ["tag"],
      stars: 0,
      forks: 0,
      views: 0,
      version: values.version || "0.1.0",
      parentId: values.parentId,
      parentSlug: parentSlug ?? null,
      parentName: parentName ?? null,
      createdAt: now,
      updatedAt: now,
    };
  })();

  function onNameChange(name: string) {
    form.setValue("name", name, { shouldDirty: true });
    if (!slugTouched.current) {
      form.setValue("slug", slugify(name), { shouldDirty: true });
    }
  }

  async function onFile(file: File | undefined) {
    setFileError(null);
    setNotice(null);
    if (!file) return;
    setFileName(file.name);
    setConfigFile(file);
    try {
      const text = await file.text();
      const partial = parseAgentConfig(text);
      const current = form.getValues();
      form.reset({
        ...current,
        ...partial,
        parentId: current.parentId,
        tools: partial.tools?.length ? partial.tools : current.tools,
        models: partial.models?.length ? partial.models : current.models,
        tags: partial.tags?.length ? partial.tags : current.tags,
      });
      if (partial.slug) slugTouched.current = true;
    } catch (error) {
      setConfigFile(null);
      setFileError(error instanceof Error ? error.message : "Fichier illisible. Utilisez du JSON ou du YAML.");
    }
  }

  async function onSubmit(data: AgentFormValues) {
    setNotice(null);
    if (!configured) {
      setNotice("Aperçu uniquement — aucune fiche n'a été enregistrée. La publication nécessite Supabase.");
      document.getElementById("apercu")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setPending(true);
    try {
      let payload = data;
      if (configFile && !data.configUrl) {
        const body = new FormData();
        body.set("file", configFile);
        const uploaded = await uploadAgentConfig(body);
        if (!uploaded.ok) {
          setNotice(uploaded.error);
          return;
        }
        payload = { ...data, configUrl: uploaded.url };
        form.setValue("configUrl", uploaded.url);
      }

      const result = await publishAgent(payload);
      if (!result.ok) {
        setNotice(result.error);
        return;
      }
      router.push(`/agents/${result.slug}`);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        {configured ? null : (
          <div className="rounded-panel border border-[color-mix(in_srgb,var(--accent-blue)_40%,transparent)] bg-pane px-4 py-3 text-chrome">
            La publication nécessite un projet Supabase configuré. Le formulaire reste utilisable :
            vous pouvez préparer la fiche et prévisualiser le résultat. Rien n&apos;est enregistré.
          </div>
        )}
        {parentName ? (
          <div className="rounded-panel border border-border bg-pane px-4 py-3 text-chrome">
            Vous partez du build « {parentName} ». La publication créera un fork avec cette référence.
          </div>
        ) : null}
        {notice ? (
          <div className="rounded-xl border px-4 py-3 text-sm" role="status">
            {notice}
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="config-file">Fichier de config (JSON ou YAML)</Label>
          <Input
            id="config-file"
            type="file"
            accept=".json,.yaml,.yml,application/json,application/yaml,text/yaml"
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">
            {fileName
              ? `Fichier lu : ${fileName}. Les champs reconnus remplacent le formulaire.`
              : "Le fichier préremplit le formulaire. Clés acceptées : name, slug, short_description, long_description, use_case, models, tools, config_url, tags, version."}
          </p>
          <FieldError message={fileError ?? undefined} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              value={values.name}
              onChange={(event) => onNameChange(event.target.value)}
              aria-invalid={Boolean(form.formState.errors.name)}
            />
            <FieldError message={form.formState.errors.name?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              value={values.slug}
              onChange={(event) => {
                slugTouched.current = true;
                form.setValue("slug", event.target.value, { shouldDirty: true });
              }}
              aria-invalid={Boolean(form.formState.errors.slug)}
            />
            <FieldError message={form.formState.errors.slug?.message} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="short">Description courte</Label>
          <Textarea
            id="short"
            value={values.shortDescription}
            onChange={(event) => form.setValue("shortDescription", event.target.value, { shouldDirty: true })}
            aria-invalid={Boolean(form.formState.errors.shortDescription)}
          />
          <FieldError message={form.formState.errors.shortDescription?.message} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="use-case">Cas d&apos;usage</Label>
          <Textarea
            id="use-case"
            value={values.useCase}
            onChange={(event) => form.setValue("useCase", event.target.value, { shouldDirty: true })}
            aria-invalid={Boolean(form.formState.errors.useCase)}
          />
          <FieldError message={form.formState.errors.useCase?.message} />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <div className="space-y-2">
            <Label htmlFor="config-url">Lien dépôt ou config</Label>
            <Input
              id="config-url"
              type="url"
              placeholder="https://"
              value={values.configUrl}
              onChange={(event) => form.setValue("configUrl", event.target.value, { shouldDirty: true })}
              aria-invalid={Boolean(form.formState.errors.configUrl)}
            />
            <FieldError message={form.formState.errors.configUrl?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="version">Version</Label>
            <Input
              id="version"
              value={values.version}
              onChange={(event) => form.setValue("version", event.target.value, { shouldDirty: true })}
              aria-invalid={Boolean(form.formState.errors.version)}
            />
            <FieldError message={form.formState.errors.version?.message} />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="long">Description longue (Markdown)</Label>
          <Textarea
            id="long"
            className="min-h-40 font-mono text-sm"
            value={values.longDescription}
            onChange={(event) => form.setValue("longDescription", event.target.value, { shouldDirty: true })}
            aria-invalid={Boolean(form.formState.errors.longDescription)}
          />
          <FieldError message={form.formState.errors.longDescription?.message} />
        </div>

        <ChipEditor
          label="Modèles"
          hint="Entrée ou virgule pour ajouter. Exemple : claude-sonnet-4.5"
          placeholder="Ajouter un modèle"
          values={values.models}
          onChange={(models) => form.setValue("models", models, { shouldDirty: true, shouldValidate: true })}
          error={form.formState.errors.models?.message}
        />

        <ChipEditor
          label="Tags"
          hint="Huit tags maximum, plutôt courts."
          placeholder="Ajouter un tag"
          values={values.tags}
          onChange={(tags) => form.setValue("tags", tags, { shouldDirty: true, shouldValidate: true })}
          error={form.formState.errors.tags?.message}
        />

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Outils et connexions</legend>
          {tools.fields.map((field, index) => (
            <div key={field.id} className="space-y-2 rounded-panel border border-border bg-pane p-3">
              <div className="grid gap-2 sm:grid-cols-[1fr_8rem_auto]">
                <div className="space-y-1">
                  <Label htmlFor={`tool-name-${index}`}>Nom</Label>
                  <Input
                    id={`tool-name-${index}`}
                    {...form.register(`tools.${index}.name`)}
                    aria-invalid={Boolean(form.formState.errors.tools?.[index]?.name)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Type</Label>
                  <Select
                    value={values.tools[index]?.type ?? "mcp"}
                    onValueChange={(value) =>
                      form.setValue(`tools.${index}.type`, value as ToolType, { shouldDirty: true })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mcp">MCP</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Retirer l'outil"
                    disabled={tools.fields.length === 1}
                    onClick={() => tools.remove(index)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor={`tool-description-${index}`}>Description</Label>
                <Input
                  id={`tool-description-${index}`}
                  {...form.register(`tools.${index}.description`)}
                  aria-invalid={Boolean(form.formState.errors.tools?.[index]?.description)}
                />
              </div>
              <FieldError
                message={
                  form.formState.errors.tools?.[index]?.name?.message ||
                  form.formState.errors.tools?.[index]?.description?.message
                }
              />
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => tools.append({ name: "", type: "mcp", description: "" })}
          >
            <Plus />
            Ajouter un outil
          </Button>
          <FieldError message={form.formState.errors.tools?.message} />
        </fieldset>

        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Publication…" : configured ? "Publier l'agent" : "Prévisualiser la fiche"}
        </Button>
      </form>

      <div id="apercu" className="xl:sticky xl:top-20 xl:self-start">
        <p className="mb-3 font-mono text-hint tracking-[0.1em] text-[var(--ink-secondary)] uppercase">
          Aperçu
        </p>
        <div className="rounded-panel border border-border bg-pane p-4 sm:p-6">
          <AgentDetail agent={previewAgent} />
        </div>
      </div>
    </div>
  );
}
