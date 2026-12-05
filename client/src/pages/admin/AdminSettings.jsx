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
} from "lucide-react";

import { Link as RouterLink, useSearchParams } from "react-router";

import { getSettings, updateSettings } from "../../api/client";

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

function pick(obj, keys) {
  return JSON.stringify(keys.map((k) => obj?.[k] ?? null));
}

export default function AdminSettings() {
  const { refresh } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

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
    getSettings().then((s) => {
      setSettings(s);
      setSaved(s);
      setLoading(false);
    });
  }, []);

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

  // Helpers for arrays inside settings.about (timeline, values, boardOfDirectors).
  function setAboutField(section, idx, field, value) {
    setSettings((prev) => {
      const list = [...(prev.about?.[section] || [])];
      list[idx] = { ...list[idx], [field]: value };
      return { ...prev, about: { ...prev.about, [section]: list } };
    });
  }

  function addAboutItem(section, empty) {
    setSettings((prev) => ({
      ...prev,
      about: {
        ...prev.about,
        [section]: [...(prev.about?.[section] || []), empty],
      },
    }));
  }

  function removeAboutItem(section, idx) {
    setSettings((prev) => ({
      ...prev,
      about: {
        ...prev.about,
        [section]: (prev.about?.[section] || []).filter((_, i) => i !== idx),
      },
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
      const updated = await updateSettings(settings);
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
    setAboutField,
    addAboutItem,
    removeAboutItem,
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

/* ------------------------------------------------------------------ */
/* General                                                             */
/* ------------------------------------------------------------------ */

function GeneralTab({ settings, set }) {
  return (
    <>
      <Card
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

      <Card title="Footer" description="Shown at the bottom of every page.">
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

function HomepageTab({ settings, set, setListItem, addListItem, removeListItem }) {
  return (
    <>
      <Card title="1. Hero section" description="The large banner at the top of the homepage.">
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

function AboutTab({
  settings,
  set,
  setAboutField,
  addAboutItem,
  removeAboutItem,
  setLeadership,
}) {
  return (
    <>
      <Card title="1. Introduction" description="The summary at the top of the About page.">
        <Field label="About summary">
          <Textarea
            rows={3}
            value={settings.aboutSummary}
            onChange={(e) => set("aboutSummary", e.target.value)}
          />
        </Field>
      </Card>

      <Card title="2. Mission & vision">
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
        title="3. Board of Directors"
        action={
          <Button
            variant="secondary"
            onClick={() =>
              addAboutItem("boardOfDirectors", {
                name: "",
                position: "",
                photoUrl: "",
                description: "",
                order: (settings.about?.boardOfDirectors?.length || 0) + 1,
                isActive: true,
              })
            }
          >
            <Plus size={16} /> Add member
          </Button>
        }
      >
        <div className="space-y-3">
          {(settings.about?.boardOfDirectors || []).map((member, i) => (
            <div key={i} className="space-y-3 bg-navy-50/50 p-3 rounded-lg">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-navy-800">
                  {member.name || `Board member ${i + 1}`}
                </p>
                <IconButton
                  variant="danger"
                  onClick={() => removeAboutItem("boardOfDirectors", i)}
                >
                  <Trash2 size={16} />
                </IconButton>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <Field label="Name">
                  <Input
                    placeholder="e.g. Dilli Raj Khanal, Ph.D."
                    value={member.name || ""}
                    onChange={(e) =>
                      setAboutField("boardOfDirectors", i, "name", e.target.value)
                    }
                  />
                </Field>

                <Field label="Position">
                  <Input
                    placeholder="e.g. Chairman"
                    value={member.position || ""}
                    onChange={(e) =>
                      setAboutField("boardOfDirectors", i, "position", e.target.value)
                    }
                  />
                </Field>
              </div>

              <Field label="Photo">
                <ImageUpload
                  value={member.photoUrl || ""}
                  onChange={(url) =>
                    setAboutField("boardOfDirectors", i, "photoUrl", url)
                  }
                  shape="square"
                />
              </Field>

              <Field label="Description" hint="Optional">
                <Textarea
                  rows={2}
                  value={member.description || ""}
                  onChange={(e) =>
                    setAboutField("boardOfDirectors", i, "description", e.target.value)
                  }
                />
              </Field>

              <div className="grid md:grid-cols-2 gap-3 items-end">
                <Field label="Display order">
                  <Input
                    type="number"
                    value={member.order ?? i + 1}
                    onChange={(e) =>
                      setAboutField(
                        "boardOfDirectors",
                        i,
                        "order",
                        Number(e.target.value),
                      )
                    }
                  />
                </Field>

                <div className="pb-1.5">
                  <ToggleRow
                    title="Show on website"
                    checked={member.isActive !== false}
                    onChange={(v) =>
                      setAboutField("boardOfDirectors", i, "isActive", v)
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="4. Core values"
        description="The 'What Sets Us Apart' cards."
        action={
          <Button
            variant="secondary"
            onClick={() =>
              addAboutItem("values", {
                icon: "GraduationCap",
                colorKey: "blue",
                title: "",
                text: "",
              })
            }
          >
            <Plus size={16} /> Add value
          </Button>
        }
      >
        <div className="space-y-3">
          {(settings.about?.values || []).map((item, i) => (
            <div
              key={i}
              className="grid md:grid-cols-[120px_100px_1fr_36px] gap-2 items-start bg-navy-50/50 p-3 rounded-lg"
            >
              <Select
                value={item.icon}
                onChange={(e) => setAboutField("values", i, "icon", e.target.value)}
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>

              <Select
                value={item.colorKey}
                onChange={(e) =>
                  setAboutField("values", i, "colorKey", e.target.value)
                }
              >
                {COLOR_OPTIONS.map((opt) => (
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
                    setAboutField("values", i, "title", e.target.value)
                  }
                />
                <Textarea
                  rows={2}
                  placeholder="Description"
                  value={item.text}
                  onChange={(e) => setAboutField("values", i, "text", e.target.value)}
                />
              </div>

              <IconButton
                variant="danger"
                onClick={() => removeAboutItem("values", i)}
              >
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="5. Our Journey timeline"
        action={
          <Button
            variant="secondary"
            onClick={() =>
              addAboutItem("timeline", { year: "", title: "", description: "" })
            }
          >
            <Plus size={16} /> Add milestone
          </Button>
        }
      >
        <div className="space-y-3">
          {(settings.about?.timeline || []).map((item, i) => (
            <div
              key={i}
              className="grid md:grid-cols-[100px_1fr_36px] gap-2 items-start bg-navy-50/50 p-3 rounded-lg"
            >
              <Input
                placeholder="Year"
                value={item.year}
                onChange={(e) =>
                  setAboutField("timeline", i, "year", e.target.value)
                }
              />

              <div className="space-y-2">
                <Input
                  placeholder="Title"
                  value={item.title}
                  onChange={(e) =>
                    setAboutField("timeline", i, "title", e.target.value)
                  }
                />
                <Textarea
                  rows={2}
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) =>
                    setAboutField("timeline", i, "description", e.target.value)
                  }
                />
              </div>

              <IconButton
                variant="danger"
                onClick={() => removeAboutItem("timeline", i)}
              >
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}
        </div>
      </Card>

      <Card title="6. Leadership quote" description="The featured quote at the end of the About page.">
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
      <Card title="Contact information">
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
