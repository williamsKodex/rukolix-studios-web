"use client";

import { useEffect, useRef, useState } from "react";
import {
  Image as ImageIcon,
  Save,
  Globe,
  Upload,
  Info,
  Loader2,
  Check,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  KeyRound,
  Lock,
} from "lucide-react";
import {
  getCustomization,
  updateCustomization,
} from "@/lib/api/distributorCustomization";
import { changePassword } from "@/lib/api/distributorAuth";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/context/AuthContext";

const TABS = [
  { key: "branding", label: "Branding" },
  { key: "featured_showcase", label: "Featured Showcase" },
  { key: "profile", label: "Profile" },
  { key: "business_info", label: "Business Info" },
  { key: "monetization", label: "Monetization" },
  { key: "verification", label: "Verification" },
  { key: "security", label: "Security" },
];

function formatDate(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StatusPill({ tone, children }) {
  const styles = {
    good: "text-emerald-400 bg-emerald-950/60 border-emerald-800/40",
    warn: "text-amber-400 bg-amber-950/60 border-amber-800/40",
    bad: "text-red-400 bg-red-950/60 border-red-800/40",
    neutral: "text-zinc-400 bg-zinc-800/60 border-zinc-700/40",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

function ReadOnlyField({ label, value }) {
  return (
    <div>
      <div className="text-xs text-zinc-500 mb-1">{label}</div>
      <div className="text-sm text-zinc-200">{value ?? "—"}</div>
    </div>
  );
}

export default function StudioCustomization() {
  const [activeTab, setActiveTab] = useState("branding");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saved, setSaved] = useState(false);

  // Branding
  const [logoUrl, setLogoUrl] = useState(null);
  const [bannerUrl, setBannerUrl] = useState(null);
  const [watermarkUrl, setWatermarkUrl] = useState(null);
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [watermarkFile, setWatermarkFile] = useState(null);

  // Featured showcase
  const [featuredOptions, setFeaturedOptions] = useState([]);
  const [featuredKey, setFeaturedKey] = useState("");

  // Profile
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [emailVerifiedAt, setEmailVerifiedAt] = useState(null);
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  // Business info
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const [businessRegNumber, setBusinessRegNumber] = useState("");
  const [taxIdNumber, setTaxIdNumber] = useState("");

  // Monetization + verification (read-only)
  const [monetization, setMonetization] = useState(null);
  const [verification, setVerification] = useState(null);

  // Security
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);

  const { distributor } = useAuth();

  const logoInputRef = useRef(null);
  const bannerInputRef = useRef(null);
  const watermarkInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    getCustomization()
      .then((data) => {
        if (cancelled) return;
        setLogoUrl(data.logo_url);
        setBannerUrl(data.banner_url);
        setWatermarkUrl(data.watermark_url);
        setWatermarkEnabled(!!data.watermark_enabled);
        setFeaturedOptions(data.featured_content_options || []);
        setFeaturedKey(
          data.featured_content
            ? `${data.featured_content.type}:${data.featured_content.id}`
            : "",
        );

        setCompanyName(data.company_name || "");
        setContactName(data.contact_name || "");
        setEmail(data.email || "");
        setEmailVerifiedAt(data.email_verified_at || null);
        setPhone(data.phone || "");
        setBio(data.bio || "");

        setWebsite(data.website || "");
        setCountry(data.country || "");
        setAddress(data.address || "");
        setBusinessRegNumber(data.business_registration_number || "");
        setTaxIdNumber(data.tax_identification_number || "");

        setMonetization(data.monetization || null);
        setVerification(data.verification || null);
      })
      .catch(() => {
        if (!cancelled)
          setLoadError("Couldn't load your studio customization settings.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function previewUrl(file, fallback) {
    if (file) return URL.createObjectURL(file);
    return fallback;
  }

  async function handlePublish() {
    setSaving(true);
    setSaveError(null);
    setSaved(false);

    const [featuredType, featuredId] = featuredKey
      ? featuredKey.split(":")
      : ["", ""];

    try {
      const data = await updateCustomization({
        // Branding
        watermark_enabled: watermarkEnabled,
        logo: logoFile || undefined,
        banner: bannerFile || undefined,
        watermark: watermarkFile || undefined,
        // Featured showcase
        featured_content_type: featuredType,
        featured_content_id: featuredId,
        // Profile
        company_name: companyName,
        contact_name: contactName,
        email,
        phone,
        bio,
        // Business info
        website,
        country,
        address,
        business_registration_number: businessRegNumber,
        tax_identification_number: taxIdNumber,
      });

      setLogoUrl(data.logo_url);
      setBannerUrl(data.banner_url);
      setWatermarkUrl(data.watermark_url);
      setLogoFile(null);
      setBannerFile(null);
      setWatermarkFile(null);
      setEmailVerifiedAt(data.email_verified_at || null);
      setMonetization(data.monetization || null);
      setVerification(data.verification || null);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setSaveError(
        err instanceof ApiError
          ? err.message
          : "Couldn't publish your changes.",
      );
    } finally {
      setSaving(false);
    }
  }

  // async function handleChangePassword() {
  //   setPasswordError(null);
  //   setPasswordSuccess(null);

  //   if (newPassword !== newPasswordConfirmation) {
  //     setPasswordError("New password and confirmation don't match.");
  //     return;
  //   }

  //   setPasswordSaving(true);
  //   try {
  //     const data = await changePassword({
  //       current_password: currentPassword,
  //       new_password: newPassword,
  //       new_password_confirmation: newPasswordConfirmation,
  //     });
  //     setPasswordSuccess(data.message || "Password updated.");
  //     setCurrentPassword("");
  //     setNewPassword("");
  //     setNewPasswordConfirmation("");
  //   } catch (err) {
  //     setPasswordError(
  //       err instanceof ApiError
  //         ? err.message
  //         : "Couldn't update your password.",
  //     );
  //   } finally {
  //     setPasswordSaving(false);
  //   }
  // }

  async function handleChangePassword() {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword || !newPasswordConfirmation) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== newPasswordConfirmation) {
      setPasswordError("New password and confirmation don't match.");
      return;
    }

    setPasswordSaving(true);

    try {
      const data = await changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPasswordConfirmation,
      });

      setPasswordSuccess(data.message || "Password changed successfully.");

      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordConfirmation("");
    } catch (err) {
      setPasswordError(
        err instanceof ApiError
          ? err.message
          : "Couldn't update your password.",
      );
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center text-zinc-500 gap-2 text-sm">
        <Loader2 size={16} className="animate-spin" /> Loading customization...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-center gap-2">
        <AlertTriangle size={22} className="text-amber-500" />
        <p className="text-sm text-zinc-300">{loadError}</p>
      </div>
    );
  }

  const showPublishButton =
    activeTab !== "security" &&
    activeTab !== "monetization" &&
    activeTab !== "verification";

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Studio Customization
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage studio branding, profile, business info, and account security
          </p>
        </div>
        {showPublishButton && (
          <div className="flex items-center gap-3">
            {saved && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                <Check size={14} /> Published
              </span>
            )}
            {saveError && (
              <span className="text-xs text-red-400 max-w-xs text-right">
                {saveError}
              </span>
            )}
            <button
              onClick={handlePublish}
              disabled={saving}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold py-2 px-4 rounded-full transition-colors"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              <span>Publish Changes</span>
            </button>
          </div>
        )}
      </div>

      {/* Customization Navigation */}
      <div className="bg-[#181818] border border-[#272727] rounded-xl overflow-hidden">
        <div className="flex items-center gap-6 px-4 border-b border-[#272727] bg-[#121212] text-sm font-medium overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-3.5 whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-red-600 text-white font-semibold"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === "branding" && (
            <div className="space-y-8 max-w-4xl">
              {/* Studio Logo */}
              <div className="flex items-start justify-between gap-6 pb-6 border-b border-[#272727]">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">
                    Studio Identifier Mark
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Appears across production slates, player overlays, and media
                    press kits.
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-2">
                    Recommended: 800 x 800 px PNG (Transparent)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-black border-2 border-red-600 flex items-center justify-center text-red-600 font-black text-3xl shrink-0 overflow-hidden">
                    {logoFile || logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl(logoFile, logoUrl)}
                        alt="Studio logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      companyName?.[0]?.toUpperCase() || "R"
                    )}
                  </div>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    className="flex items-center gap-2 bg-[#272727] hover:bg-[#383838] text-xs font-medium py-2 px-4 rounded-full border border-zinc-700 transition-colors"
                  >
                    <Upload size={14} />
                    <span>Change Mark</span>
                  </button>
                </div>
              </div>

              {/* Catalog Hero Banner */}
              <div className="flex items-start justify-between gap-6 pb-6 border-b border-[#272727]">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">
                    Catalog Banner Billboard
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Displays at the top of the producer showcase page on Rukolix
                    web and smart TV apps.
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-2">
                    Recommended: 2048 x 1152 px High-Res Graphic
                  </p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className="w-64 h-24 bg-[#121212] rounded-lg border border-[#272727] flex items-center justify-center text-zinc-600 overflow-hidden relative">
                    {bannerFile || bannerUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewUrl(bannerFile, bannerUrl)}
                        alt="Catalog banner"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={24} />
                    )}
                  </div>
                  <input
                    ref={bannerInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
                  />
                  <button
                    onClick={() => bannerInputRef.current?.click()}
                    className="flex items-center gap-2 bg-[#272727] hover:bg-[#383838] text-xs font-medium py-2 px-4 rounded-full border border-zinc-700 transition-colors"
                  >
                    <Upload size={14} />
                    <span>Upload Banner</span>
                  </button>
                </div>
              </div>

              {/* Watermark Overlay */}
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">
                    Playback Watermark
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Applies a subtle studio bug watermark to preview screeners
                    and trailer streams. Uses your studio logo for branding.
                  </p>
                  <label className="flex items-center gap-2 mt-3 text-xs text-zinc-300 cursor-pointer w-fit">
                    <input
                      type="checkbox"
                      checked={watermarkEnabled}
                      onChange={(e) => setWatermarkEnabled(e.target.checked)}
                      className="rounded border-zinc-600 bg-[#121212] text-red-600 focus:ring-red-600 focus:ring-offset-0"
                    />
                    Enable watermark on playback
                  </label>
                </div>
                {/* <div className="flex flex-col items-end gap-3">
                  {(watermarkFile || watermarkUrl) && (
                    <div className="w-16 h-16 rounded-lg bg-[#121212] border border-[#272727] overflow-hidden">
                      <img
                        src={previewUrl(watermarkFile, watermarkUrl)}
                        alt="Watermark"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <input
                    ref={watermarkInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setWatermarkFile(e.target.files?.[0] || null)}
                  />
                  <button
                    onClick={() => watermarkInputRef.current?.click()}
                    className="flex items-center gap-2 bg-[#272727] hover:bg-[#383838] text-xs font-medium py-2 px-4 rounded-full border border-zinc-700 transition-colors"
                  >
                    <Upload size={14} />
                    <span>Upload Watermark Image</span>
                  </button>
                </div> */}
              </div>
            </div>
          )}

          {activeTab === "featured_showcase" && (
            <div className="space-y-6 max-w-4xl">
              <div className="bg-[#121212] border border-[#272727] rounded-xl p-5 flex items-start gap-4">
                <Info size={20} className="text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-300">
                  Select which published title from your own catalog auto-plays
                  on the primary portal hero section for first-time visitors.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-semibold text-zinc-200">
                  Featured Spotlight Title
                </label>
                {featuredOptions.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    You don&apos;t have any published titles yet — publish a
                    movie or series to feature it here.
                  </p>
                ) : (
                  <select
                    value={featuredKey}
                    onChange={(e) => setFeaturedKey(e.target.value)}
                    className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                  >
                    <option value="">None selected</option>
                    {featuredOptions.map((opt) => (
                      <option
                        key={`${opt.type}:${opt.id}`}
                        value={`${opt.type}:${opt.id}`}
                      >
                        {opt.title} (
                        {opt.type === "series" ? "Series" : "Movie"})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="space-y-6 max-w-4xl">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Production Studio Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-200 flex items-center gap-2">
                    Email
                    {emailVerifiedAt ? (
                      <span className="text-[10px] text-emerald-400 font-normal">
                        Verified
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-400 font-normal">
                        Unverified
                      </span>
                    )}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                  />
                  <p className="text-[11px] text-zinc-500">
                    Changing your email will mark it as unverified again.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-200">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Studio Bio / Mission Statement
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
              </div>
            </div>
          )}

          {activeTab === "business_info" && (
            <div className="space-y-6 max-w-4xl">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Official Website Domain
                </label>
                <div className="flex items-center bg-[#121212] border border-[#272727] rounded-lg px-3">
                  <Globe size={16} className="text-zinc-500 mr-2" />
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full bg-transparent py-3 text-xs text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-200">
                    Country (ISO code, e.g. NG)
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={country}
                    onChange={(e) => setCountry(e.target.value.toUpperCase())}
                    className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600 uppercase"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-200">
                    Business Registration Number
                  </label>
                  <input
                    type="text"
                    value={businessRegNumber}
                    onChange={(e) => setBusinessRegNumber(e.target.value)}
                    className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Tax Identification Number
                </label>
                <input
                  type="text"
                  value={taxIdNumber}
                  onChange={(e) => setTaxIdNumber(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Address
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
              </div>
            </div>
          )}

          {activeTab === "monetization" && monetization && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-[#121212] border border-[#272727] rounded-xl p-5 flex items-start gap-4">
                <Info size={20} className="text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-300">
                  These are set by Rukolix and can&apos;t be changed here.
                  Contact support if something looks wrong.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <ReadOnlyField
                  label="Commission Rate"
                  value={
                    monetization.commission_rate !== null
                      ? `${monetization.commission_rate}%`
                      : null
                  }
                />
                <div>
                  <div className="text-xs text-zinc-500 mb-1">
                    Monetization Status
                  </div>
                  <StatusPill
                    tone={
                      monetization.monetization_status === "active"
                        ? "good"
                        : "warn"
                    }
                  >
                    {monetization.monetization_status === "active" ? (
                      <ShieldCheck size={12} />
                    ) : (
                      <ShieldAlert size={12} />
                    )}
                    {monetization.monetization_status}
                  </StatusPill>
                </div>
              </div>

              {monetization.monetization_status_reason && (
                <div className="bg-amber-950/40 border border-amber-800/40 rounded-lg p-3 text-xs text-amber-300">
                  {monetization.monetization_status_reason}
                </div>
              )}
            </div>
          )}

          {activeTab === "verification" && verification && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-[#121212] border border-[#272727] rounded-xl p-5 flex items-start gap-4">
                <Info size={20} className="text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-300">
                  Reflects your account&apos;s actual verification state — this
                  page doesn&apos;t let you self-verify anything.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">
                    Account Status
                  </div>
                  <StatusPill
                    tone={
                      verification.account_status === "active" ? "good" : "bad"
                    }
                  >
                    {verification.account_status === "active" ? (
                      <ShieldCheck size={12} />
                    ) : (
                      <ShieldAlert size={12} />
                    )}
                    {verification.account_status}
                  </StatusPill>
                </div>

                <div>
                  <div className="text-xs text-zinc-500 mb-1">
                    Phone Verified
                  </div>
                  <StatusPill
                    tone={verification.phone_verified_at ? "good" : "neutral"}
                  >
                    {verification.phone_verified_at ? (
                      <ShieldCheck size={12} />
                    ) : (
                      <ShieldQuestion size={12} />
                    )}
                    {verification.phone_verified_at
                      ? formatDate(verification.phone_verified_at)
                      : "Not verified"}
                  </StatusPill>
                </div>

                <div>
                  <div className="text-xs text-zinc-500 mb-1">KYC Status</div>
                  <StatusPill
                    tone={
                      verification.kyc_status === "verified"
                        ? "good"
                        : verification.kyc_status === "rejected"
                          ? "bad"
                          : verification.kyc_status === "pending"
                            ? "warn"
                            : "neutral"
                    }
                  >
                    {verification.kyc_status === "verified" ? (
                      <ShieldCheck size={12} />
                    ) : (
                      <ShieldQuestion size={12} />
                    )}
                    {verification.kyc_status}
                  </StatusPill>
                </div>

                <ReadOnlyField
                  label="KYC Submitted"
                  value={formatDate(verification.kyc_submitted_at)}
                />
                <ReadOnlyField
                  label="KYC Verified"
                  value={formatDate(verification.kyc_verified_at)}
                />
              </div>

              {verification.kyc_rejection_reason && (
                <div className="bg-red-950/40 border border-red-800/40 rounded-lg p-3 text-xs text-red-300">
                  <span className="font-medium">Rejection reason: </span>
                  {verification.kyc_rejection_reason}
                </div>
              )}
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6 max-w-md">
              <div className="flex items-center gap-3 pb-4 border-b border-[#272727]">
                <div className="p-2.5 bg-zinc-800/60 border border-zinc-700/40 rounded-lg text-zinc-300">
                  <KeyRound size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">
                    Change Password
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    You&apos;ll stay signed in here, but other devices will be
                    signed out.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Current Password
                </label>
                <div className="flex items-center bg-[#121212] border border-[#272727] rounded-lg px-3">
                  <Lock size={14} className="text-zinc-500 mr-2" />
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-transparent py-3 text-xs text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
                <p className="text-[11px] text-zinc-500">
                  At least 8 characters.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-200">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={newPasswordConfirmation}
                  onChange={(e) => setNewPasswordConfirmation(e.target.value)}
                  className="w-full bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-red-600"
                />
              </div>

              {passwordError && (
                <p className="text-xs text-red-400">{passwordError}</p>
              )}
              {passwordSuccess && (
                <p className="text-xs text-emerald-400 flex items-center gap-1.5">
                  <Check size={14} /> {passwordSuccess}
                </p>
              )}

              <button
                onClick={handleChangePassword}
                disabled={passwordSaving || !currentPassword || !newPassword}
                className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold py-2.5 rounded-lg transition-colors"
              >
                {passwordSaving && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                Update Password
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
