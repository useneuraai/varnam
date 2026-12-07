export interface TemplateData {
  bride_name: string;
  groom_name: string;
  wedding_date: string;
  wedding_venue: string;
  quote?: string;
  family_names?: string;
  rsvp_phone?: string;
  custom_message?: string;
  music_url?: string;
  // Standardized 9-section features
  bg_image_url?: string;
  slideshow_images?: string;
  dress_code?: string;
  transport_info?: string;
  scratch_enabled?: string;
  sangeet_enabled?: string;
  sangeet_date?: string;
  sangeet_venue?: string;
  reception_date?: string;
  reception_venue?: string;
  gmap_coordinates?: string;
  wedding_events?: string;
  [key: string]: any;
}

export interface TemplateConfigField {
  id: string;
  label: string;
  type: "text" | "textarea" | "datetime" | "toggle";
  placeholder?: string;
  required: boolean;
}

export interface TimelineEvent {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  time: string;
  venue?: string;
}

export interface FormattedTimelineItem {
  id: string | number;
  sequence: number;
  time: string;
  name: string;
  venue: string;
  description?: string;
  isMuhurtham?: boolean;
}

export function parseTimelineEvents(raw?: string | any[]): TimelineEvent[] {
  if (!raw) return [];
  let list: any[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {}
    if (list.length === 0 && typeof raw === "string") {
      const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length > 0) {
        list = lines.map((l, i) => {
          const parts = l.split("|").map((p) => p.trim());
          return {
            id: `evt-${i + 1}`,
            title: parts[0] || `Program ${i + 1}`,
            subtitle: "",
            date: parts[1] || "",
            time: parts[2] || "",
            venue: parts[3] || "",
          };
        });
      }
    }
  }

  return list
    .filter((item) => {
      const t = String(item.title || item.name || "").trim().toLowerCase();
      return !t.includes("snanam") && !t.includes("add program events with date, time, and venue");
    })
    .map((item, idx) => {
      let title = String(item.title || item.name || `Program ${idx + 1}`).trim();
      if (title.toLowerCase() === "sacred wedding ceremony") title = "Wedding";
      if (title.toLowerCase() === "grand reception & feast") title = "Reception";
      return {
        id: String(item.id || `evt-${idx + 1}`),
        title,
        subtitle: item.subtitle || item.description || "",
        date: item.date || "",
        time: item.time || "",
        venue: item.venue || "",
      };
    });
}

/**
 * Builds formatted timeline events for RoyalWeddingTimeline across all templates.
 * If user customized programs in wedding_events, displays those programs.
 * Otherwise, cleanly defaults to "Wedding" and "Reception" without any Mangala Snanam.
 */
export function getTemplateTimelineEvents(
  data: TemplateData,
  venueFallback: string = "The Leela Palace Courtyard"
): FormattedTimelineItem[] {
  const customEvents = parseTimelineEvents(data.wedding_events);

  if (customEvents.length > 0) {
    return customEvents.map((prog, idx) => {
      const name = prog.title || (prog as any).name || `Program ${idx + 1}`;
      
      const displayDate = formatDisplayDate(prog.date);
      const displayTime = formatDisplayTime(prog.time);
      const timeParts = [displayDate, displayTime].filter(Boolean);
      const timeStr = timeParts.length > 0 ? timeParts.join(" · ") : (prog.time || "Auspicious Time");

      const venueStr = prog.venue?.trim() || data.wedding_venue?.trim() || venueFallback;
      const isMuhurtham =
        idx === 0 ||
        name.toLowerCase().includes("wedding") ||
        name.toLowerCase().includes("muhurtham") ||
        name.toLowerCase().includes("kalyanam");

      return {
        id: prog.id || `evt-${idx + 1}`,
        sequence: idx + 1,
        time: timeStr,
        name: name,
        venue: venueStr,
        description: prog.subtitle || "",
        isMuhurtham,
      };
    });
  }

  // Default to "Wedding" and "Reception" (No Mangala Snanam)
  const weddingVenue = data.wedding_venue?.trim() || venueFallback;
  const receptionVenue = data.reception_venue?.trim() || weddingVenue;

  let weddingTimeStr = "08:42 AM";
  let weddingDateStr = "";
  if (data.wedding_date) {
    try {
      const d = new Date(data.wedding_date);
      if (!isNaN(d.getTime())) {
        weddingDateStr = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        weddingTimeStr = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      }
    } catch {}
  }

  let receptionTimeStr = "06:30 PM";
  let receptionDateStr = weddingDateStr;
  if (data.reception_date) {
    try {
      const rd = new Date(data.reception_date);
      if (!isNaN(rd.getTime())) {
        receptionDateStr = rd.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        receptionTimeStr = rd.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      }
    } catch {}
  }

  return [
    {
      id: "prog-wedding",
      sequence: 1,
      time: [weddingDateStr, weddingTimeStr].filter(Boolean).join(" · ") || "08:42 AM",
      name: "Wedding",
      venue: weddingVenue,
      description: "Sacred Muhurtham & Vows",
      isMuhurtham: true,
    },
    {
      id: "prog-reception",
      sequence: 2,
      time: [receptionDateStr, receptionTimeStr].filter(Boolean).join(" · ") || "06:30 PM",
      name: "Reception",
      venue: receptionVenue,
      description: "Grand Celebrations & Feast",
      isMuhurtham: false,
    },
  ];
}

export function toYMD(val?: string | null): string {
  if (!val) return "";
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
  } catch {}
  const match = String(val).match(/\d{4}-\d{2}-\d{2}/);
  if (match) return match[0];
  return "";
}

export function toHHMM(val?: string | null): string {
  if (!val) return "09:00";
  const s = String(val).trim();
  if (/^\d{2}:\d{2}$/.test(s)) return s;
  const ampmMatch = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (ampmMatch) {
    let h = parseInt(ampmMatch[1], 10);
    const m = ampmMatch[2];
    const meridiem = ampmMatch[3]?.toUpperCase();
    if (meridiem === "PM" && h < 12) h += 12;
    if (meridiem === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m}`;
  }
  try {
    const d = new Date(val as string);
    if (!isNaN(d.getTime())) {
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }
  } catch {}
  return "09:00";
}

export function formatDisplayTime(hhmm?: string | null): string {
  if (!hhmm) return "";
  const s = String(hhmm).trim();
  if (/AM|PM/i.test(s)) return s;
  const match = s.match(/(\d{1,2}):(\d{2})/);
  if (!match) return s;
  let h = parseInt(match[1], 10);
  const m = match[2];
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m} ${ampm}`;
}

export function formatDisplayDate(ymd?: string | null): string {
  if (!ymd) return "";
  const s = String(ymd).trim();
  try {
    const parts = s.split("-");
    if (parts.length === 3 && parts[0].length === 4) {
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    }
    const d2 = new Date(s);
    if (!isNaN(d2.getTime())) {
      return d2.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
  } catch {}
  return s;
}

export const SHARED_LICENSE_FIELDS: TemplateConfigField[] = [
  {
    id: "slideshow_images",
    label: "Photo Gallery Images (Comma-separated URLs)",
    type: "textarea",
    placeholder:
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900",
    required: false,
  },
  { id: "reception_date", label: "Reception Date & Time", type: "datetime", required: false },
  {
    id: "reception_venue",
    label: "Reception Venue Address",
    type: "textarea",
    placeholder: "Grand Ballroom, Sri Krishna Mahal, Chennai",
    required: false,
  },
  {
    id: "wedding_events",
    label: "Program Timeline Schedule",
    type: "textarea",
    placeholder: "Add program events with date, time, and venue.",
    required: false,
  },
  {
    id: "gmap_coordinates",
    label: "Google Maps Venue Location",
    type: "text",
    placeholder: "Sri Krishna Mahal Chromepet Chennai",
    required: false,
  },
];

export interface TemplateDefinition {
  slug: string;
  name: string;
  description: string;
  category: string;
  religion: string;
  language: string;
  price: number;
  thumbnailUrl: string;
  previewMusicUrl: string;
  hasOpeningAnimation?: boolean;
  fields: TemplateConfigField[];
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    slug: "sage-classic",
    name: "Sage Classic",
    description:
      "Perfect for serene garden celebrations, royal daytime muhurthams, and couples desiring botanical sage aesthetics with timeless South Indian elegance.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/sage-classic/hero.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Ananya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Siddharth", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Venue",
        type: "textarea",
        placeholder: "The Leela Palace Courtyard, Adyar Seaface, MRC Nagar, Chennai - 600028",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united amidst royal sage blossoms and auspicious traditions, embarking on an eternal sacred journey together.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Families",
        type: "text",
        placeholder: "The Sundararajan & Ranganathan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact", type: "text", placeholder: "+91 98401 23456", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings on our special day.",
        required: false,
      },
    ],
  },
  {
    slug: "lavender-classic",
    name: "Lavender Classic",
    description:
      "Perfect for enchanting evening soirees, whimsical floral mandapams, and romantic celebrations framed by cascading wisteria and soft pastel blooms.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/lavender-classic/hero.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Ananya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Siddharth", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Venue",
        type: "textarea",
        placeholder: "The Leela Palace Courtyard, Adyar Seaface, MRC Nagar, Chennai - 600028",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united amidst royal wisteria blossoms and sacred blessings, embarking on an eternal auspicious journey together.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Families",
        type: "text",
        placeholder: "The Sundararajan & Ranganathan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact", type: "text", placeholder: "+91 98401 23456", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings on our special day.",
        required: false,
      },
    ],
  },
  {
    slug: "rose-classic",
    name: "Rose Classic",
    description:
      "Perfect for fairytale ballroom celebrations, grand palace receptions, and couples who treasure timeless floral romance, blush roses, and candlelit luxury.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/rose-classic/hero.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Ananya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Siddharth", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Venue",
        type: "textarea",
        placeholder: "The Leela Palace Courtyard, Adyar Seaface, MRC Nagar, Chennai - 600028",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united amidst sacred blessings and timeless traditions, embarking on an eternal auspicious journey together.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Families",
        type: "text",
        placeholder: "The Sundararajan & Ranganathan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact", type: "text", placeholder: "+91 98401 23456", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings on our special day.",
        required: false,
      },
    ],
  },
  {
    slug: "mayura-classic",
    name: "Mayura Classic",
    description:
      "Perfect for majestic heritage courtyards, vibrant royal sangeets, and celebrations adorned with jewel-toned peacock plumes and opulent palace jharokhas.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/mayura-classic/hero_peacock_arch.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Ananya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Siddharth", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Venue",
        type: "textarea",
        placeholder: "The Leela Palace Courtyard, Adyar Seaface, MRC Nagar, Chennai - 600028",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united amidst royal gardens and serene blessings, embarking on an eternal sacred journey together.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Families",
        type: "text",
        placeholder: "The Sundararajan & Ranganathan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact", type: "text", placeholder: "+91 98401 23456", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings on our special day.",
        required: false,
      },
    ],
  },
  {
    slug: "palace-garden",
    name: "Palace Garden",
    description:
      "Perfect for royal lakeside palace weddings, open-air pavilion ceremonies, and destination celebrations surrounded by carved marble arches and blooming hydrangeas.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/mayura-palace/hero_peacock_arch.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Ananya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Siddharth", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Venue",
        type: "textarea",
        placeholder: "The Leela Palace Courtyard, Adyar Seaface, MRC Nagar, Chennai - 600028",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united amidst royal gardens and serene blessings, embarking on an eternal sacred journey together.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Families",
        type: "text",
        placeholder: "The Sundararajan & Ranganathan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact", type: "text", placeholder: "+91 98401 23456", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings on our special day.",
        required: false,
      },
    ],
  },
  {
    slug: "temple-invitation",
    name: "Temple Invitation",
    description:
      "A bespoke South Indian temple celebration featuring a soaring carved gopuram scroll reveal, ornate mandap arches, hanging jasmine photo gallery, and classic EB Garamond typography.",
    category: "Premium",
    religion: "",
    language: "",
    price: 1499,
    hasOpeningAnimation: false,
    thumbnailUrl: "/images/temple-invitation/thumbnail.png",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Ananya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Arjun", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Venue",
        type: "textarea",
        placeholder: "Sri Kapaleeshwarar Temple Mandapam, Mylapore, Chennai - 600004",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united in sacred harmony, embarking on an eternal journey of love, grace, and lifelong companionship.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Families",
        type: "text",
        placeholder: "The Sundararajan & Ranganathan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact", type: "text", placeholder: "+91 98401 23456", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "Together with our families, we joyfully invite you to grace our wedding ceremony with your presence and heartfelt blessings.",
        required: false,
      },
    ],
  },
];

export const getTemplateBySlug = (slug: string): TemplateDefinition | undefined => {
  let t = TEMPLATES.find((tpl) => tpl.slug === slug);
  if (!t) {
    const legacyAliases: Record<string, string> = {
      "mayura-palace": "palace-garden",
      "pista-classic": "sage-classic",
      "mint-classic": "sage-classic",
      "emerald-classic": "sage-classic",
      "lilac-classic": "lavender-classic",
      "purple-classic": "lavender-classic",
      "wisteria-classic": "lavender-classic",
      "classic-rose": "rose-classic",
      "swarna-rose": "rose-classic",
      "blush-classic": "rose-classic",
      "royal-garden": "palace-garden",
      "mayura-mandapam": "palace-garden",
      "peacock-classic": "mayura-classic",
    };
    const targetSlug = legacyAliases[slug];
    if (targetSlug) {
      t = TEMPLATES.find((tpl) => tpl.slug === targetSlug);
    }
  }
  if (!t) return undefined;
  return {
    ...t,
    fields: [...t.fields, ...SHARED_LICENSE_FIELDS],
  };
};

export const getDefaultTemplateData = (slug: string): TemplateData => {
  const template = getTemplateBySlug(slug);
  if (!template) {
    return {
      bride_name: "Sriya",
      groom_name: "Karthik",
      wedding_date: new Date(Date.now() + 95 * 24 * 60 * 60 * 1000).toISOString(),
      wedding_venue: "Sri Krishna Mahal, 123, GST Road, Chromepet, Chennai - 600044",
    };
  }

  const defaultData: Record<string, string> = {};
  template.fields.forEach((field) => {
    defaultData[field.id] = field.placeholder || "";
  });

  // Default dates, events, and coordinates (rounded to the minute to avoid SSR/CSR hydration drift)
  const baseDateMs = Math.floor(Date.now() / 60000) * 60000 + 95 * 24 * 60 * 60 * 1000;
  defaultData["wedding_date"] = new Date(baseDateMs).toISOString();
  defaultData["reception_date"] = new Date(baseDateMs + 4 * 60 * 60 * 1000).toISOString();
  defaultData["wedding_events"] = "";
  defaultData["gmap_coordinates"] = "";
  defaultData["slideshow_images"] =
    template.category?.toLowerCase() === "premium" || template.slug === "temple-invitation"
      ? ""
      : "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&q=80&w=900";

  return defaultData as unknown as TemplateData;
};

export const getEmptyTemplateData = (slug: string): TemplateData => {
  const defaults = getDefaultTemplateData(slug);
  return {
    ...defaults,
    bride_name: "",
    groom_name: "",
    wedding_date: "",
    wedding_venue: "",
    reception_date: "",
    reception_venue: "",
    family_names: "",
    quote: "",
    custom_message: "",
    rsvp_phone: "",
    gmap_coordinates: "",
    wedding_events: "",
  };
};

/**
 * Dynamic font sizing for Bride & Groom names.
 * Automatically scales down font size and tightens letter tracking when the name is long,
 * preventing awkward multi-line wraps or header overflow across all viewports.
 */
export function getNameFontSizeClass(
  name?: string,
  variant: "standard" | "grand" = "standard"
): string {
  if (!name) {
    return variant === "grand"
      ? "text-4xl sm:text-5xl md:text-6xl tracking-[0.14em] leading-tight"
      : "text-3xl sm:text-4xl md:text-[42px] tracking-[0.1em] leading-tight";
  }

  const trimmed = name.trim();
  const len = trimmed.length;
  const words = trimmed.split(/\s+/).filter(Boolean);
  const maxWord = words.length > 0 ? Math.max(...words.map((w) => w.length)) : 0;

  if (variant === "grand") {
    if (len > 23 || maxWord > 14) {
      return "text-lg sm:text-xl md:text-2xl tracking-[0.02em] leading-tight";
    }
    if (len > 17 || maxWord > 12) {
      return "text-xl sm:text-2xl md:text-3xl tracking-[0.04em] leading-tight";
    }
    if (len > 12 || maxWord > 9) {
      return "text-2xl sm:text-3xl md:text-4xl tracking-[0.07em] leading-tight";
    }
    if (len > 8 || maxWord > 7) {
      return "text-3xl sm:text-4xl md:text-5xl tracking-[0.11em] leading-tight";
    }
    return "text-4xl sm:text-5xl md:text-6xl tracking-[0.14em] leading-tight";
  }

  // Standard variant (default across templates)
  if (len > 23 || maxWord > 14) {
    return "text-base sm:text-lg md:text-xl tracking-[0.01em] leading-tight";
  }
  if (len > 17 || maxWord > 12) {
    return "text-lg sm:text-xl md:text-2xl tracking-[0.03em] leading-tight";
  }
  if (len > 12 || maxWord > 9) {
    return "text-xl sm:text-2xl md:text-[28px] tracking-[0.05em] leading-tight";
  }
  if (len > 8 || maxWord > 7) {
    return "text-2xl sm:text-3xl md:text-[36px] tracking-[0.08em] leading-tight";
  }
  return "text-3xl sm:text-4xl md:text-[42px] tracking-[0.1em] leading-tight";
}

/**
 * Dynamic font sizing for Footer couple closing statement ("Bride & Groom").
 */
export function getCoupleFooterFontSizeClass(
  bride?: string,
  groom?: string
): string {
  const combined = ((bride || "").trim() + " & " + (groom || "").trim()).length;
  if (combined > 34) {
    return "text-2xl sm:text-3xl tracking-normal leading-tight";
  }
  if (combined > 24) {
    return "text-3xl sm:text-4xl tracking-normal leading-tight";
  }
  if (combined > 16) {
    return "text-4xl sm:text-5xl tracking-wide leading-tight";
  }
  return "text-4xl sm:text-5xl md:text-6xl tracking-wide leading-tight";
}

/**
 * Extracts latitude and longitude from any coordinate string, URL, or legacy format:
 * - "13.081285,80.268547 (Venue Name)"
 * - "13.081285, 80.268547"
 * - "@13.081285,80.268547"
 * - Google Maps URLs containing lat/lng
 */
export function extractCoordinates(val?: string | null): { lat: number; lng: number } | null {
  if (!val || typeof val !== "string") return null;
  const trimmed = val.trim();
  if (!trimmed) return null;

  // 1. Google Maps @lat,lng syntax
  const atMatch = trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // 2. URL parameters query=lat,lng or q=lat,lng
  const qMatch = trimmed.match(/[?&](?:query|q)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // 3. Direct coordinates with optional spaces or trailing label in parentheses:
  // e.g. "13.081285,80.268547" or "13.081285, 80.268547 (Sri Krishna Mahal)"
  const coordMatch = trimmed.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lng = parseFloat(coordMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  return null;
}

/**
 * Builds reliable Google Maps search and embed URLs.
 * If exact map coordinates are provided, opens Google Maps pinned strictly to the coordinates
 * without any text/venue label interference (so Google Maps opens exactly where the pointer is placed).
 * Otherwise falls back to searching by venue name/address.
 */
export function getVenueMapUrls(
  gmapCoordinates?: string | null,
  weddingVenue?: string | null,
  fallbackAddress: string = "The Leela Palace Courtyard, MRC Nagar, Chennai - 600028"
): { searchUrl: string; embedUrl: string; coordinates: { lat: number; lng: number } | null } {
  const coords = extractCoordinates(gmapCoordinates) || extractCoordinates(weddingVenue);

  if (coords) {
    const query = `${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`;
    return {
      searchUrl: `https://www.google.com/maps/search/?api=1&query=${query}`,
      embedUrl: `https://maps.google.com/maps?q=${query}&t=m&z=15&output=embed&iwloc=near`,
      coordinates: coords,
    };
  }

  // Text search fallback: strip any trailing "(...)" if someone had text with parens
  const cleanVenue = weddingVenue?.trim() || "";
  const cleanGmap = gmapCoordinates?.trim() || "";
  const textLocation = cleanVenue || cleanGmap || fallbackAddress;

  return {
    searchUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(textLocation)}`,
    embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(textLocation)}&t=m&z=15&output=embed&iwloc=near`,
    coordinates: null,
  };
}


