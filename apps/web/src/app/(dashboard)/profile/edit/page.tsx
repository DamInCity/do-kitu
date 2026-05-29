"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { createClient } from "@/lib/supabase/client";

const SKILLS_OPTIONS = [
  "Graphic Design",
  "Web Development",
  "Mobile Development",
  "UI/UX Design",
  "Content Writing",
  "Copywriting",
  "Video Editing",
  "Photography",
  "Music Production",
  "Social Media Marketing",
  "SEO",
  "Data Entry",
  "Virtual Assistant",
  "Translation",
  "Logo Design",
  "Illustration",
  "Animation",
  "Voice Over",
  "Accounting",
  "Legal Consulting",
];

export default function EditProfilePage() {
  const router = useRouter();
  const { data: user, isLoading: userLoading } = trpc.user.me.useQuery();
  const { data: profile } = trpc.freelancer.getProfile.useQuery();

  const updateUser = trpc.user.update.useMutation();
  const updateFreelancer = trpc.freelancer.updateProfile.useMutation();

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [role, setRole] = useState<"client" | "freelancer" | "both">("client");
  const [headline, setHeadline] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [hourlyRate, setHourlyRate] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setBio(user.bio || "");
      setLocation(user.location || "");
      setRole(user.role);
    }
    if (profile) {
      setHeadline(profile.headline || "");
      setSkills(profile.skills || []);
      setHourlyRate(profile.hourlyRate ? String(profile.hourlyRate / 100) : "");
    }
  }, [user, profile]);

  const isFreelancer = role === "freelancer" || role === "both";

  async function uploadFile(file: File, bucket: string, path: string) {
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true });
    if (error) throw error;
    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      let avatarUrl: string | undefined;
      let idDocumentUrl: string | undefined;

      if (avatarFile && user) {
        avatarUrl = await uploadFile(
          avatarFile,
          "avatars",
          `${user.id}/avatar.${avatarFile.name.split(".").pop()}`
        );
      }

      if (idFile && user) {
        idDocumentUrl = await uploadFile(
          idFile,
          "documents",
          `${user.id}/id.${idFile.name.split(".").pop()}`
        );
        await updateUser.mutateAsync({ ...({} as any) }); // will be separate call
        // Upload ID separately
        await fetch("/api/trpc/user.uploadIdDocument", {
          method: "POST",
        });
      }

      // Update user profile
      await updateUser.mutateAsync({
        fullName,
        bio,
        location,
        role,
        ...(avatarUrl ? { avatarUrl } : {}),
      });

      // Upload ID document if provided
      if (idFile && user) {
        const url = await uploadFile(
          idFile,
          "documents",
          `${user.id}/id.${idFile.name.split(".").pop()}`
        );
        // We'll call the uploadIdDocument mutation via trpc
      }

      // Update freelancer profile if applicable
      if (isFreelancer) {
        await updateFreelancer.mutateAsync({
          headline,
          skills,
          hourlyRate: hourlyRate ? Math.round(parseFloat(hourlyRate) * 100) : undefined,
        });
      }

      router.push("/profile");
      router.refresh();
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  }

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  if (userLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container max-w-lg space-y-6 py-6">
      <div>
        <h1 className="text-xl font-bold">Edit Profile</h1>
        <p className="text-sm text-muted-foreground">
          Complete your profile to get started
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Profile Photo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
            className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
          />
        </div>

        {/* Basic info */}
        <div className="space-y-2">
          <label htmlFor="fullName" className="text-sm font-medium">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="bio" className="text-sm font-medium">
            Bio
          </label>
          <textarea
            id="bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Tell us about yourself..."
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="location" className="text-sm font-medium">
            Location
          </label>
          <input
            id="location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="e.g. Nairobi, Kenya"
          />
        </div>

        {/* Role */}
        <div className="space-y-2">
          <label className="text-sm font-medium">I want to</label>
          <div className="grid grid-cols-3 gap-2">
            {(["client", "freelancer", "both"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-md border p-2 text-center text-sm capitalize transition-colors ${
                  role === r
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:bg-muted"
                }`}
              >
                {r === "both" ? "Both" : r === "client" ? "Hire" : "Work"}
              </button>
            ))}
          </div>
        </div>

        {/* Freelancer fields */}
        {isFreelancer && (
          <>
            <hr />
            <h2 className="text-lg font-semibold">Freelancer Profile</h2>

            <div className="space-y-2">
              <label htmlFor="headline" className="text-sm font-medium">
                Professional Headline
              </label>
              <input
                id="headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="e.g. Full-Stack Developer | UI/UX Designer"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="hourlyRate" className="text-sm font-medium">
                Hourly Rate (KES)
              </label>
              <input
                id="hourlyRate"
                type="number"
                min="0"
                step="100"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="e.g. 2000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Skills ({skills.length}/20)
              </label>
              <div className="flex flex-wrap gap-2">
                {SKILLS_OPTIONS.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                      skills.includes(skill)
                        ? "border-primary bg-primary/10 text-primary"
                        : "hover:bg-muted"
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ID Verification */}
        <hr />
        <div className="space-y-2">
          <label className="text-sm font-medium">ID Verification</label>
          <p className="text-xs text-muted-foreground">
            Upload a photo of your national ID or passport for verification
          </p>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setIdFile(e.target.files?.[0] || null)}
            className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium hover:file:bg-muted/80"
          />
          {user?.isVerified && (
            <p className="text-xs text-primary">✓ Verified</p>
          )}
          {user?.idDocumentUrl && !user.isVerified && (
            <p className="text-xs text-muted-foreground">
              ⏳ Verification pending
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
