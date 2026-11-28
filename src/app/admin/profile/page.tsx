"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/AdminShell";
import { FormField } from "@/components/admin/FormField";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { adminFetch, adminUpload } from "@/lib/admin-api";
import { apiFetch } from "@/lib/api";

const profileSchema = z.object({
  full_name: z.string().min(1),
  headline: z.string(),
  bio: z.string(),
  avatar_url: z.string(),
  resume_url: z.string(),
  email: z.string(),
  location: z.string(),
  social_links: z.string(),
});
type ProfileForm = z.infer<typeof profileSchema>;
export default function ProfilePage() {
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const profile = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: () => apiFetch("/api/profile"),
  });
  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      headline: "",
      bio: "",
      avatar_url: "",
      resume_url: "",
      email: "",
      location: "",
      social_links: "{}",
    },
  });
  const avatarUrl = useWatch({ control: form.control, name: "avatar_url" });
  const resumeUrl = useWatch({ control: form.control, name: "resume_url" });
  useEffect(() => {
    if (profile.data)
      form.reset({
        ...profile.data,
        avatar_url: profile.data.avatar_url ?? "",
        resume_url: profile.data.resume_url ?? "",
        email: profile.data.email ?? "",
        location: profile.data.location ?? "",
        social_links: JSON.stringify(profile.data.social_links, null, 2),
      });
  }, [form, profile.data]);
  const save = useMutation({
    mutationFn: async (values: ProfileForm) => {
      let social_links: Record<string, string>;
      try {
        const parsed: unknown = JSON.parse(values.social_links);
        if (
          typeof parsed !== "object" ||
          parsed === null ||
          Array.isArray(parsed)
        )
          throw new Error();
        social_links = Object.fromEntries(
          Object.entries(parsed).filter(
            (entry): entry is [string, string] => typeof entry[1] === "string",
          ),
        );
      } catch {
        throw new Error(
          "Social links must be a JSON object with string values.",
        );
      }
      return adminFetch("/api/admin/profile", {
        method: "put",
        body: JSON.stringify({
          ...values,
          avatar_url: values.avatar_url || null,
          resume_url: values.resume_url || null,
          email: values.email || null,
          location: values.location || null,
          social_links,
        }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin", "profile"] });
      toast.success("Profile updated");
    },
    onError: (error: Error) => toast.error(error.message),
  });
  async function uploadResume(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please choose a PDF file.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const result = await adminUpload(
        "/api/admin/resume",
        body,
        () => undefined,
      );
      if (result?.publicUrl) {
        form.setValue("resume_url", result.publicUrl);
        toast.success("Resume uploaded");
      }
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Resume upload failed",
      );
    } finally {
      setUploading(false);
    }
  }
  return (
    <AdminShell>
      <header className="mb-6">
        <p className="text-sm text-muted">Public portfolio details</p>
        <h1 className="mt-1 font-display text-3xl font-bold">
          Profile & Resume
        </h1>
      </header>
      {profile.isLoading ? (
        <div className="h-96 animate-pulse rounded-2xl bg-surface" />
      ) : profile.error ? (
        <p role="alert" className="rounded-xl border border-border p-6">
          {profile.error.message}
        </p>
      ) : (
        <form
          onSubmit={form.handleSubmit((values) => save.mutate(values))}
          className="max-w-3xl space-y-5 rounded-2xl border border-border bg-surface p-5 md:p-7"
        >
          <FormField label="Full name" {...form.register("full_name")} />
          <FormField label="Headline" {...form.register("headline")} />
          <FormField label="Email" type="email" {...form.register("email")} />
          <FormField label="Location" {...form.register("location")} />
          <FormField label="Bio">
            <textarea
              {...form.register("bio")}
              rows={6}
              className="w-full rounded-xl border border-border bg-background p-3 outline-none focus:border-accent"
            />
          </FormField>
          <FormField label="Social links JSON">
            <textarea
              {...form.register("social_links")}
              rows={5}
              className="w-full rounded-xl border border-border bg-background p-3 font-mono text-sm outline-none focus:border-accent"
            />
          </FormField>
          <div>
            <p className="mb-2 text-sm font-medium">Profile photo</p>
            <ImageUploader
              bucket="avatars"
              value={avatarUrl}
              onChange={(url) => form.setValue("avatar_url", url)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">
              Resume PDF
              <input
                type="file"
                accept="application/pdf"
                onChange={(event) => void uploadResume(event.target.files?.[0])}
                className="mt-2 block w-full text-sm text-muted"
              />
            </label>
            {uploading && (
              <p className="mt-2 text-sm text-muted">Uploading resume…</p>
            )}
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm text-accent"
              >
                View current resume
              </a>
            )}
          </div>
          <button
            disabled={save.isPending}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground disabled:opacity-50"
          >
            {save.isPending ? "Saving…" : "Save profile"}
          </button>
        </form>
      )}
    </AdminShell>
  );
}
