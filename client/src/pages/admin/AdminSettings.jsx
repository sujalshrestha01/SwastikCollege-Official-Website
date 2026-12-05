import { useEffect, useMemo, useState } from "react";

import {
  Save,
  Plus,
  Trash2,
  Link as LinkIcon,
  Eye,
  FileDown,
  Users as UsersIcon,
  Building2,
  Home,
  Info,
  Phone,
  Sparkles,
  SlidersHorizontal,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  HeartHandshake,
  Trophy,
  Target,
  Compass,
  BookOpenCheck,
} from "lucide-react";

import { Link as RouterLink, useLocation, useSearchParams } from "react-router";

import { getSettings, updateSettings, resolveImageUrl } from "../../api/client";

import {
  Card,
  Field,
  Input,
  Select,
  Button,
  IconButton,
  Banner,
  Textarea,
  Switch,
} from "../../components/admin/Ui";

import ImageUpload from "../../components/admin/ImageUpload";
import { useSettings } from "../../context/SettingsContext";
import HeroCarouselUpload from "../../components/admin/HeroCarouselUpload";
import ItemList from "../../components/admin/ItemList";

const ICON_OPTIONS = [
  "GraduationCap",
  "Users",
  "Lightbulb",
  "HeartHandshake",
  "Trophy",
  "Target",
  "Compass",
  "BookOpenCheck",
];

const COLOR_OPTIONS = ["blue", "emerald", "amber", "rose"];

const VALUE_ICONS = {
  GraduationCap,
  Users: UsersIcon,
  Lightbulb,
  HeartHandshake,
  Trophy,
  Target,
  Compass,
  BookOpenCheck,
};

const COLOR_SWATCH = {
  blue: "bg-blue-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

const COLOR_CHIP = {
  blue: "bg-blue-100 text-blue-700",
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
};

// Each tab lists the settings keys it edits, so we can show which tabs have
// unsaved changes. Within a tab, cards follow the order they appear on the site.
const TABS = [
  {
    id: "general",
    label: "General",
    icon: Building2,
    description: "Shown on every page: college identity, top announcement bar, footer.",
    keys: [
      "collegeName",
      "collegeShortName",
      "establishedYear",
      "affiliation",
      "logoUrl",
      "announcementBarEnabled",
      "announcementBarText",
      "footerNote",
    ],
  },
  {
    id: "homepage",
    label: "Homepage",
    icon: Home,
    description: "Homepage content, top to bottom.",
    keys: [
      "heroHeadline",
      "heroSubheadline",
      "heroCtaText",
      "heroCtaLink",
      "heroImageUrl",
      "heroImages",
      "heroStatusLog",
      "whyChooseUs",
      "campusVideo",
    ],
  },
  {
    id: "about",
    label: "About",
    icon: Info,
    description: "About page content, top to bottom.",
    keys: ["aboutSummary", "missionStatement", "visionStatement", "about"],
  },
  {
    id: "contact",
    label: "Contact & Social",
    icon: Phone,
    description: "Used on the Contact page, footer and homepage status card.",
    keys: [
      "address",
      "phone",
      "email",
      "officeHours",
      "mapEmbedUrl",
      "socialLinks",
    ],
  },
  {
    id: "seasonal",
    label: "Seasonal",
    icon: Sparkles,
    description: "Festival themes and decorations.",
    keys: ["dashainTheme"],
  },
  {
    id: "advanced",
    label: "Advanced",
    icon: SlidersHorizontal,
    description: "Module switches and links to related admin pages.",
    keys: ["features", "stats"],
  },
];

const TAB_IDS = TABS.map((t) => t.id);

// The website sorts board members by their `order` number; sort the same way
// here so the admin list matches what visitors see.
function sortBoard(s) {
  const board = s?.about?.boardOfDirectors;
  if (!Array.isArray(board)) return s;
  const sorted = [...board].sort((a, b) => (a?.order || 0) - (b?.order || 0));
  return { ...s, about: { ...s.about, boardOfDirectors: sorted } };
}

function pick(obj, keys) {
  return JSON.stringify(keys.map((k) => obj?.[k] ?? null));
}

export default function AdminSettings() {
  const { refresh } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const activeTab = TAB_IDS.includes(searchParams.get("tab"))
    ? searchParams.get("tab")
    : "general";

  function selectTab(id) {
    setSearchParams({ tab: id }, { replace: true });
  }

  useEffect(() => {
    getSettings().then((raw) => {
      const s = sortBoard(raw);
      setSettings(s);
      setSaved(s);
      setLoading(false);
    });
  }, []);

  // Links from the Website map and search can point at one card, e.g.
  // ?tab=about#board. Scroll to it and highlight it briefly.
  useEffect(() => {
    if (loading || !location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.add("ring-2", "ring-marigold-400", "ring-offset-2");
    const t = setTimeout(
      () => el.classList.remove("ring-2", "ring-marigold-400", "ring-offset-2"),
      2000,
    );
    return () => clearTimeout(t);
  }, [loading, location.key, location.hash, activeTab]);

  const dirtyTabs = useMemo(() => {
    if (!settings || !saved) return new Set();
    return new Set(
      TABS.filter((t) => pick(settings, t.keys) !== pick(saved, t.keys)).map(
        (t) => t.id,
      ),
    );
  }, [settings, saved]);

  const hasUnsaved = dirtyTabs.size > 0;

  // Warn before closing or reloading the browser tab with unsaved edits.
  useEffect(() => {
    if (!hasUnsaved) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsaved]);

  function set(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function setNested(key, field, value) {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), [field]: value },
    }));
  }

  // Generic helpers for top-level arrays (stats, heroStatusLog, whyChooseUs).
  function setListItem(key, idx, field, value) {
    setSettings((prev) => {
      const list = [...(prev[key] || [])];
      list[idx] = { ...list[idx], [field]: value };
      return { ...prev, [key]: list };
    });
  }

  function addListItem(key, empty) {
    setSettings((prev) => ({ ...prev, [key]: [...(prev[key] || []), empty] }));
  }

  function removeListItem(key, idx) {
    setSettings((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((_, i) => i !== idx),
    }));
  }

  // Replace a whole list inside settings.about (timeline, values, boardOfDirectors).
  function setAboutList(section, list) {
    setSettings((prev) => ({
      ...prev,
      about: { ...prev.about, [section]: list },
    }));
  }

  function setLeadership(field, value) {
    setSettings((prev) => ({
      ...prev,
      about: {
        ...prev.about,
        leadership: { ...prev.about?.leadership, [field]: value },
      },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    try {
      const updated = sortBoard(await updateSettings(settings));
      setSettings(updated);
      setSaved(updated);
      await refresh();
      setMessage({ type: "success", text: "Settings saved and live on the site." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    setSettings(saved);
    setMessage(null);
  }

  if (loading || !settings) {
    return <p className="text-sm text-navy-400">Loading…</p>;
  }

  const tab = TABS.find((t) => t.id === activeTab);

  const helpers = {
    settings,
    set,
    setNested,
    setListItem,
    addListItem,
    removeListItem,
    setAboutList,
    setLeadership,
  };

  return (
    <div className="max-w-4xl">
      {/* Sticky header: title, save bar and tabs */}
      <div className="sticky -top-4 sm:-top-6 lg:-top-8 z-10 bg-paper pt-2 pb-3 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl text-navy-800">Site Settings</h1>
            <p className="text-sm text-navy-500 mt-1">
              Content and details used across the public website.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {hasUnsaved && (
              <>
                <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Unsaved changes
                </span>
                <Button variant="secondary" onClick={handleDiscard} disabled={saving}>
                  Discard
                </Button>
              </>
            )}
            <Button onClick={handleSave} disabled={saving || !hasUnsaved}>
              <Save size={16} /> {saving ? "Saving…" : "Save All Changes"}
            </Button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Settings sections"
          className="flex gap-1 overflow-x-auto border-b border-navy-100"
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(t.id)}
                className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  active
                    ? "border-marigold-500 text-navy-800"
                    : "border-transparent text-navy-500 hover:text-navy-700 hover:border-navy-200"
                }`}
              >
                <Icon size={16} />
                {t.label}
                {dirtyTabs.has(t.id) && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-amber-500"
                    title="Unsaved changes"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6 pt-4">
        {message && <Banner type={message.type}>{message.text}</Banner>}

        <p className="text-sm text-navy-500">{tab.description}</p>

        {activeTab === "general" && <GeneralTab {...helpers} />}
        {activeTab === "homepage" && <HomepageTab {...helpers} />}
        {activeTab === "about" && <AboutTab {...helpers} />}
        {activeTab === "contact" && <ContactTab {...helpers} />}
        {activeTab === "seasonal" && <SeasonalTab {...helpers} />}
        {activeTab === "advanced" && <AdvancedTab {...helpers} />}

        <div className="flex justify-end pb-6">
          <Button onClick={handleSave} disabled={saving || !hasUnsaved}>
            <Save size={16} /> {saving ? "Saving…" : "Save All Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function ToggleRow({ checked, onChange, title, hint }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <div>
        <p className="text-sm font-medium text-navy-800">{title}</p>
        {hint && <p className="text-xs text-navy-500 mt-0.5">{hint}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}

function ShortcutLink({ to, icon: Icon, children }) {
  return (
    <RouterLink
      to={to}
      className="flex items-center justify-between gap-3 rounded-lg border border-navy-100 px-4 py-3 text-sm text-navy-700 hover:border-marigold-300 hover:bg-marigold-50/40 transition-colors"
    >
      <span className="flex items-center gap-2">
        {Icon && <Icon size={16} className="text-navy-400" />}
        {children}
      </span>
      <ExternalLink size={14} className="text-navy-300" />
    </RouterLink>
  );
}

function Avatar({ url, name }) {
  if (url) {
    return (
      <img
        src={resolveImageUrl(url)}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full object-cover bg-navy-100"
      />
    );
  }
  const initials = (name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-100 text-xs font-semibold text-navy-600">
      {initials || "?"}
    </span>
  );
}

function ValueIcon({ icon, colorKey }) {
  const Icon = VALUE_ICONS[icon] || GraduationCap;
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
        COLOR_CHIP[colorKey] || COLOR_CHIP.blue
      }`}
    >
      <Icon size={18} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* General                                                             */
/* ------------------------------------------------------------------ */

function GeneralTab({ settings, set }) {
  return (
    <>
      <Card
        id="identity"
        title="College identity"
        description="Name and logo used in the navbar, footer and page titles."
      >
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="College name">
            <Input
              value={settings.collegeName}
              onChange={(e) => set("collegeName", e.target.value)}
            />
          </Field>

          <Field label="Short name" hint="Used in compact spaces like the navbar">
            <Input
              value={settings.collegeShortName}
              onChange={(e) => set("collegeShortName", e.target.value)}
            />
          </Field>

          <Field label="Established year">
            <Input
              value={settings.establishedYear}
              onChange={(e) => set("establishedYear", e.target.value)}
            />
          </Field>

          <Field label="Affiliation">
            <Input
              value={settings.affiliation}
              onChange={(e) => set("affiliation", e.target.value)}
            />
          </Field>

          <Field label="Logo">
            <ImageUpload
              value={settings.logoUrl}
              onChange={(url) => set("logoUrl", url)}
              shape="square"
            />
          </Field>
        </div>
      </Card>

      <Card
        id="announcement"
        title="Announcement bar"
        description="The scrolling strip at the very top of every page."
      >
        <div className="space-y-4">
          <ToggleRow
            title="Show announcement bar"
            checked={Boolean(settings.announcementBarEnabled)}
            onChange={(v) => set("announcementBarEnabled", v)}
          />

          <Field label="Announcement text">
            <Input
              value={settings.announcementBarText}
              onChange={(e) => set("announcementBarText", e.target.value)}
            />
          </Field>
        </div>
      </Card>

      <Card id="footer" title="Footer" description="Shown at the bottom of every page.">
        <Field label="Footer note">
          <Input
            value={settings.footerNote}
            onChange={(e) => set("footerNote", e.target.value)}
          />
        </Field>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Homepage                                                            */
/* ------------------------------------------------------------------ */

function HomepageTab({
  settings,
  set,
  setNested,
  setListItem,
  addListItem,
  removeListItem,
}) {
  return (
    <>
      <Card id="hero"
        title="1. Hero section" description="The large banner at the top of the homepage.">
        <div className="space-y-4">
          <Field label="Headline">
            <Input
              value={settings.heroHeadline}
              onChange={(e) => set("heroHeadline", e.target.value)}
            />
          </Field>

          <Field label="Subheadline">
            <Textarea
              rows={2}
              value={settings.heroSubheadline}
              onChange={(e) => set("heroSubheadline", e.target.value)}
            />
          </Field>

          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Button text">
              <Input
                value={settings.heroCtaText}
                onChange={(e) => set("heroCtaText", e.target.value)}
              />
            </Field>

            <Field label="Button link">
              <Input
                value={settings.heroCtaLink}
                onChange={(e) => set("heroCtaLink", e.target.value)}
              />
            </Field>
          </div>

          <Field label="Hero image">
            <ImageUpload
              value={settings.heroImageUrl}
              onChange={(url) => set("heroImageUrl", url)}
            />
          </Field>

          <Field
            label="Hero carousel images"
            hint="If any images are added here, the carousel replaces the single hero image above."
          >
            <HeroCarouselUpload
              images={settings.heroImages || []}
              onChange={(images) => set("heroImages", images)}
            />
          </Field>
        </div>
      </Card>

      <Card
        id="status-card"
        title="2. Hero status card"
        description="The terminal-style card next to the hero headline. Leave 'Value' blank on college/affiliation/contact rows to fill it in automatically from the General and Contact tabs."
        action={
          <Button
            variant="secondary"
            onClick={() => addListItem("heroStatusLog", { label: "", value: "" })}
          >
            <Plus size={16} /> Add row
          </Button>
        }
      >
        <div className="space-y-2">
          {(settings.heroStatusLog || []).map((row, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_36px] gap-2">
              <Input
                placeholder="Label (e.g. college)"
                value={row.label}
                onChange={(e) =>
                  setListItem("heroStatusLog", i, "label", e.target.value)
                }
              />
              <Input
                placeholder="Value (optional)"
                value={row.value}
                onChange={(e) =>
                  setListItem("heroStatusLog", i, "value", e.target.value)
                }
              />
              <IconButton
                variant="danger"
                onClick={() => removeListItem("heroStatusLog", i)}
              >
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}
        </div>
      </Card>

      <Card
        id="why-choose-us"
        title="3. Why Choose Us cards"
        description="The feature cards under 'Why Choose Us?'."
        action={
          <Button
            variant="secondary"
            onClick={() =>
              addListItem("whyChooseUs", {
                icon: "GraduationCap",
                title: "",
                description: "",
              })
            }
          >
            <Plus size={16} /> Add card
          </Button>
        }
      >
        <div className="space-y-3">
          {(settings.whyChooseUs || []).map((item, i) => (
            <div
              key={i}
              className="grid md:grid-cols-[140px_1fr_36px] gap-2 items-start bg-navy-50/50 p-3 rounded-lg"
            >
              <Select
                value={item.icon}
                onChange={(e) =>
                  setListItem("whyChooseUs", i, "icon", e.target.value)
                }
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>

              <div className="space-y-2">
                <Input
                  placeholder="Title"
                  value={item.title}
                  onChange={(e) =>
                    setListItem("whyChooseUs", i, "title", e.target.value)
                  }
                />
                <Textarea
                  rows={2}
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) =>
                    setListItem("whyChooseUs", i, "description", e.target.value)
                  }
                />
              </div>

              <IconButton
                variant="danger"
                onClick={() => removeListItem("whyChooseUs", i)}
              >
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}
        </div>
      </Card>

      <Card
        id="campus-video"
        title="4. Campus culture video"
        description="Full-width band after Academic Programs: a silent, looping video with this text over it. Phones show the still image instead of the video."
      >
        <div className="space-y-4">
          <Field label="Heading">
            <Input
              value={settings.campusVideo?.heading || ""}
              onChange={(e) => setNested("campusVideo", "heading", e.target.value)}
            />
          </Field>

          <Field label="Text">
            <Textarea
              rows={2}
              value={settings.campusVideo?.text || ""}
              onChange={(e) => setNested("campusVideo", "text", e.target.value)}
            />
          </Field>

          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Button text" hint="Leave blank to hide the button">
              <Input
                value={settings.campusVideo?.ctaText || ""}
                onChange={(e) => setNested("campusVideo", "ctaText", e.target.value)}
              />
            </Field>

            <Field label="Button link">
              <Input
                value={settings.campusVideo?.ctaLink || ""}
                onChange={(e) => setNested("campusVideo", "ctaLink", e.target.value)}
              />
            </Field>
          </div>

          <Field
            label="Video link"
            hint="Leave blank to use the campus video built into the website (phones get a smaller copy of it automatically). Only put a link here to play a different video; that one is used on phones and laptops alike, so keep it under about 10 MB."
          >
            <Input
              placeholder="Blank = built-in campus video"
              value={settings.campusVideo?.videoUrl || ""}
              onChange={(e) => setNested("campusVideo", "videoUrl", e.target.value)}
            />
          </Field>

          <Field
            label="Still image"
            hint="Shown before the video starts and on phones. If empty, a default campus photo is used."
          >
            <ImageUpload
              value={settings.campusVideo?.posterUrl || ""}
              onChange={(url) => setNested("campusVideo", "posterUrl", url)}
            />
          </Field>
        </div>
      </Card>

      <Card
        title="Further down the homepage"
        description="These sections get their content from their own admin pages."
      >
        <div className="grid sm:grid-cols-2 gap-2">
          <ShortcutLink to="/admin/courses">Programs overview</ShortcutLink>
          <ShortcutLink to="/admin/events">Event countdown & events</ShortcutLink>
          <ShortcutLink to="/admin/notices">News & notices</ShortcutLink>
          <ShortcutLink to="/admin/placement-partners">Placement partners</ShortcutLink>
          <ShortcutLink to="/admin/blog">Blog</ShortcutLink>
          <ShortcutLink to="/admin/visibility" icon={Eye}>
            Show / hide homepage sections
          </ShortcutLink>
        </div>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

function AboutTab({ settings, set, setAboutList, setLeadership }) {
  return (
    <>
      <Card id="intro"
        title="1. Introduction" description="The summary at the top of the About page.">
        <Field label="About summary">
          <Textarea
            rows={3}
            value={settings.aboutSummary}
            onChange={(e) => set("aboutSummary", e.target.value)}
          />
        </Field>
      </Card>

      <Card id="mission-vision"
        title="2. Mission & vision">
        <div className="space-y-4">
          <Field label="Mission statement">
            <Textarea
              rows={2}
              value={settings.missionStatement}
              onChange={(e) => set("missionStatement", e.target.value)}
            />
          </Field>

          <Field label="Vision statement">
            <Textarea
              rows={2}
              value={settings.visionStatement}
              onChange={(e) => set("visionStatement", e.target.value)}
            />
          </Field>
        </div>
      </Card>

      <Card
        id="board"
        title="3. Board of Directors"
        description="Use the arrows to set the order shown on the website. Click the pencil to edit a member."
      >
        <ItemList
          items={settings.about?.boardOfDirectors || []}
          onChange={(list) =>
            setAboutList(
              "boardOfDirectors",
              list.map((m, i) => ({ ...m, order: i + 1 })),
            )
          }
          createItem={() => ({
            name: "",
            position: "",
            photoUrl: "",
            description: "",
            isActive: true,
          })}
          itemLabel="member"
          getName={(m) => m.name}
          isDimmed={(m) => m.isActive === false}
          renderSummary={(m, i, patch) => (
            <div className="flex items-center gap-3">
              <Avatar url={m.photoUrl} name={m.name} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-navy-800 truncate">
                  {m.name || <span className="text-navy-400">New member</span>}
                </p>
                <p className="text-xs text-navy-500 truncate">
                  {m.position || "No position set"}
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-xs text-navy-500">
                {m.isActive === false ? "Hidden" : "Visible"}
                <Switch
                  checked={m.isActive !== false}
                  onChange={(v) => patch({ isActive: v })}
                />
              </div>
            </div>
          )}
          renderEditor={(m, i, patch) => (
            <div className="grid sm:grid-cols-[auto_1fr] gap-5">
              <ImageUpload
                label="Photo"
                value={m.photoUrl || ""}
                onChange={(url) => patch({ photoUrl: url })}
                shape="circle"
              />
              <div className="space-y-3">
                <div className="grid md:grid-cols-2 gap-3">
                  <Field label="Name">
                    <Input
                      placeholder="e.g. Dilli Raj Khanal, Ph.D."
                      value={m.name || ""}
                      onChange={(e) => patch({ name: e.target.value })}
                    />
                  </Field>
                  <Field label="Position">
                    <Input
                      placeholder="e.g. Chairman"
                      value={m.position || ""}
                      onChange={(e) => patch({ position: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="Short bio" hint="Optional. Shown on the member's card.">
                  <Textarea
                    rows={2}
                    value={m.description || ""}
                    onChange={(e) => patch({ description: e.target.value })}
                  />
                </Field>
                <ToggleRow
                  title="Show on website"
                  checked={m.isActive !== false}
                  onChange={(v) => patch({ isActive: v })}
                />
              </div>
            </div>
          )}
        />
      </Card>

      <Card
        id="values"
        title="4. Core values"
        description="The 'What Sets Us Apart' cards, in display order."
      >
        <ItemList
          items={settings.about?.values || []}
          onChange={(list) => setAboutList("values", list)}
          createItem={() => ({
            icon: "GraduationCap",
            colorKey: "blue",
            title: "",
            text: "",
          })}
          itemLabel="value"
          getName={(v) => v.title}
          renderSummary={(v) => (
            <div className="flex items-center gap-3">
              <ValueIcon icon={v.icon} colorKey={v.colorKey} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-navy-800 truncate">
                  {v.title || <span className="text-navy-400">New value</span>}
                </p>
                <p className="text-xs text-navy-500 truncate">{v.text}</p>
              </div>
            </div>
          )}
          renderEditor={(v, i, patch) => (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Icon">
                  <div className="flex flex-wrap gap-1.5">
                    {ICON_OPTIONS.map((name) => {
                      const Icon = VALUE_ICONS[name];
                      const selected = v.icon === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          title={name}
                          onClick={() => patch({ icon: name })}
                          className={`p-2 rounded-lg border transition-colors ${
                            selected
                              ? "border-marigold-400 bg-marigold-50 text-navy-800"
                              : "border-navy-100 text-navy-500 hover:border-navy-300"
                          }`}
                        >
                          <Icon size={18} />
                        </button>
                      );
                    })}
                  </div>
                </Field>
                <Field label="Colour">
                  <div className="flex gap-2">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        title={c}
                        onClick={() => patch({ colorKey: c })}
                        className={`h-8 w-8 rounded-full ${COLOR_SWATCH[c]} ${
                          v.colorKey === c
                            ? "ring-2 ring-offset-2 ring-navy-700"
                            : "opacity-70 hover:opacity-100"
                        }`}
                      />
                    ))}
                  </div>
                </Field>
              </div>
              <Field label="Title">
                <Input
                  value={v.title || ""}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </Field>
              <Field label="Description">
                <Textarea
                  rows={2}
                  value={v.text || ""}
                  onChange={(e) => patch({ text: e.target.value })}
                />
              </Field>
            </div>
          )}
        />
      </Card>

      <Card
        id="timeline"
        title="5. Our Journey timeline"
        description="Milestones in the order they appear, usually oldest first."
      >
        <ItemList
          items={settings.about?.timeline || []}
          onChange={(list) => setAboutList("timeline", list)}
          createItem={() => ({ year: "", title: "", description: "" })}
          itemLabel="milestone"
          getName={(t) => [t.year, t.title].filter(Boolean).join(" · ")}
          renderSummary={(t) => (
            <div className="flex items-center gap-3">
              <span className="shrink-0 min-w-[64px] rounded-md bg-navy-50 px-2 py-1 text-center text-xs font-semibold text-navy-700">
                {t.year || "Year"}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-navy-800 truncate">
                  {t.title || <span className="text-navy-400">New milestone</span>}
                </p>
                <p className="text-xs text-navy-500 truncate">{t.description}</p>
              </div>
            </div>
          )}
          renderEditor={(t, i, patch) => (
            <div className="space-y-3">
              <div className="grid md:grid-cols-[140px_1fr] gap-3">
                <Field label="Year" hint="e.g. 2012 or Present Day">
                  <Input
                    value={t.year || ""}
                    onChange={(e) => patch({ year: e.target.value })}
                  />
                </Field>
                <Field label="Title">
                  <Input
                    value={t.title || ""}
                    onChange={(e) => patch({ title: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Description">
                <Textarea
                  rows={2}
                  value={t.description || ""}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </Field>
            </div>
          )}
        />
      </Card>

      <Card id="leadership"
        title="6. Leadership quote" description="The featured quote at the end of the About page.">
        <div className="space-y-4">
          <Field label="Quote">
            <Textarea
              rows={3}
              value={settings.about?.leadership?.text || ""}
              onChange={(e) => setLeadership("text", e.target.value)}
            />
          </Field>

          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Author name">
              <Input
                value={settings.about?.leadership?.author || ""}
                onChange={(e) => setLeadership("author", e.target.value)}
              />
            </Field>

            <Field label="Author role">
              <Input
                value={settings.about?.leadership?.role || ""}
                onChange={(e) => setLeadership("role", e.target.value)}
              />
            </Field>
          </div>
        </div>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Contact & Social                                                    */
/* ------------------------------------------------------------------ */

const SOCIAL_FIELDS = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourcollege" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "twitter", label: "Twitter / X" },
  { key: "tiktok", label: "TikTok" },
];

function ContactTab({ settings, set, setNested }) {
  return (
    <>
      <Card id="contact-info" title="Contact information">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Address">
            <Input
              value={settings.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </Field>

          <Field label="Phone">
            <Input
              value={settings.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </Field>

          <Field label="Email">
            <Input
              value={settings.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </Field>

          <Field label="Office hours">
            <Input
              value={settings.officeHours}
              onChange={(e) => set("officeHours", e.target.value)}
            />
          </Field>

          <Field
            label="Google Maps embed URL"
            hint="Shown on the Contact page."
            className="md:col-span-2"
          >
            <Input
              value={settings.mapEmbedUrl}
              onChange={(e) => set("mapEmbedUrl", e.target.value)}
            />
          </Field>
        </div>
      </Card>

      <Card
        id="social"
        title="Social media links"
        description="Shown as icons in the footer. Leave a field blank to hide that icon."
      >
        <div className="grid md:grid-cols-2 gap-4">
          {SOCIAL_FIELDS.map((f) => (
            <Field
              key={f.key}
              label={
                <span className="flex items-center gap-1.5">
                  <LinkIcon size={14} /> {f.label}
                </span>
              }
            >
              <Input
                value={settings.socialLinks?.[f.key] || ""}
                onChange={(e) => setNested("socialLinks", f.key, e.target.value)}
                placeholder={f.placeholder}
              />
            </Field>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Seasonal                                                            */
/* ------------------------------------------------------------------ */

function SeasonalTab({ settings, setNested }) {
  const theme = settings.dashainTheme || {};
  const setTheme = (field, value) => setNested("dashainTheme", field, value);
  const scheduled = theme.autoSchedule !== false;
  const missingDates = theme.enabled && scheduled && (!theme.startDate || !theme.endDate);

  return (
    <Card
      id="dashain"
        title="Dashain theme"
      description="Seasonal kite decorations on the homepage."
    >
      <div className="space-y-5">
        <ToggleRow
          title="Enable Dashain theme"
          checked={Boolean(theme.enabled)}
          onChange={(v) => setTheme("enabled", v)}
        />

        <div className="border-t border-navy-100 pt-4 space-y-4">
          <ToggleRow
            title="Schedule automatically"
            hint="Show the theme only between the start and end dates."
            checked={scheduled}
            onChange={(v) => setTheme("autoSchedule", v)}
          />

          {scheduled && (
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Start date">
                <Input
                  type="date"
                  value={theme.startDate || ""}
                  onChange={(e) => setTheme("startDate", e.target.value)}
                />
              </Field>
              <Field label="End date">
                <Input
                  type="date"
                  value={theme.endDate || ""}
                  onChange={(e) => setTheme("endDate", e.target.value)}
                />
              </Field>
            </div>
          )}

          {missingDates && (
            <Banner type="error">
              Set both a start and an end date, or the theme won't appear.
            </Banner>
          )}
        </div>

        <div className="border-t border-navy-100 pt-4 space-y-4">
          <ToggleRow
            title="Flying kites in the hero"
            checked={theme.showFlyingKites !== false}
            onChange={(v) => setTheme("showFlyingKites", v)}
          />

          <ToggleRow
            title="Kites across the homepage"
            hint="Decorative kites further down the page, including near Why Choose Us."
            checked={theme.showHomepageKites !== false}
            onChange={(v) => setTheme("showHomepageKites", v)}
          />

          <Field label="Number of homepage kites">
            <Select
              value={String(theme.homepageKiteCount ?? 8)}
              onChange={(e) => setTheme("homepageKiteCount", Number(e.target.value))}
            >
              {Array.from({ length: 11 }, (_, i) => i + 2).map((count) => (
                <option key={count} value={count}>
                  {count} kites
                </option>
              ))}
            </Select>
          </Field>

          <ToggleRow
            title="White kite strings"
            checked={theme.showKiteStrings !== false}
            onChange={(v) => setTheme("showKiteStrings", v)}
          />
        </div>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Advanced                                                            */
/* ------------------------------------------------------------------ */

function AdvancedTab({ settings, setNested, setListItem, addListItem, removeListItem }) {
  return (
    <>
      <Card title="Modules">
        <ToggleRow
          title="Disable Blog"
          hint="Hides the Blog link from the navbar and turns off the blog pages."
          checked={Boolean(settings.features?.blogDisabled)}
          onChange={(v) => setNested("features", "blogDisabled", v)}
        />
      </Card>

      <Card title="Related admin pages">
        <div className="grid sm:grid-cols-2 gap-2">
          <ShortcutLink to="/admin/visibility" icon={Eye}>
            Page & section visibility
          </ShortcutLink>
          <ShortcutLink to="/admin/downloads" icon={FileDown}>
            Navbar downloads
          </ShortcutLink>
          <ShortcutLink to="/admin/users" icon={UsersIcon}>
            Users & passwords
          </ShortcutLink>
        </div>
      </Card>

      <Card
        title="Quick stats"
        description="Animated counters (e.g. '2000+ Students'). Not currently shown on any page of the site."
        action={
          <Button
            variant="secondary"
            onClick={() => addListItem("stats", { label: "", value: 0, suffix: "" })}
          >
            <Plus size={16} /> Add stat
          </Button>
        }
      >
        <div className="space-y-2">
          {(settings.stats || []).map((s, i) => (
            <div key={i} className="grid grid-cols-[1fr_100px_80px_36px] gap-2">
              <Input
                placeholder="Label"
                value={s.label}
                onChange={(e) => setListItem("stats", i, "label", e.target.value)}
              />
              <Input
                type="number"
                placeholder="Value"
                value={s.value}
                onChange={(e) =>
                  setListItem("stats", i, "value", Number(e.target.value))
                }
              />
              <Input
                placeholder="Suffix (+)"
                value={s.suffix}
                onChange={(e) => setListItem("stats", i, "suffix", e.target.value)}
              />
              <IconButton variant="danger" onClick={() => removeListItem("stats", i)}>
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
