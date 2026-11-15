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
      const t = String(item.title || item.name || "").toLowerCase();
      return !t.includes("snanam");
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
  fields: TemplateConfigField[];
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    slug: "sage-classic",
    name: "Sage Classic",
    description:
      "Regal sage green classic wedding invitation featuring grand archway with hanging golden bells, white lilies, mint roses, traditional dholak drums, golden wax seal scratch reveal, and royal timings program.",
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
      "Regal wisteria classic wedding invitation featuring grand lavender palace archway, 3D hanging wisteria flowers, purple peony blossoms, golden wax seal scratch reveal, and royal timings program.",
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
      "Regal romance classic wedding invitation featuring grand chandelier floral archway, delicate blush roses, gold foil scratch-to-reveal card, and antique parchment program.",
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
    slug: "red-classic",
    name: "Red Classic",
    description:
      "Regal temple classic wedding invitation featuring sacred Lord Ganesha archway, royal gold mandala date reveal, and rich crimson red textures.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/red-classic/hero_ganesha_arch.jpg",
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
        placeholder: "Two souls united amidst royal blessings and sacred traditions, embarking on an eternal sacred journey together.",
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
      "Regal peacock classic wedding invitation featuring carved palace jharokha archway, gold mandala sunburst timeline, and jewel-toned peacock plumes.",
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
      "Regal palace garden wedding invitation featuring carved marble jharokha, blue hydrangeas, crystal chandelier, and royal peacock motifs.",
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
    slug: "crimson-red",
    name: "Crimson Red",
    description:
      "Minimalist royal crimson wedding invitation framed with golden lotus archway, elegant typography, and smooth scroll motion.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/kamalam-kalyanam/hero_lotus_arch.jpg",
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
    slug: "lotus-swans",
    name: "Lotus & Swans",
    description:
      "Serene sacred water wedding invitation adorned with royal swans, floating lotus blossoms, and traditional hanging bells.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/tamil-classic/swan_lotus_arch_bg.jpg",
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
      { id: "rsvp_phone", label: "RSVP Contact Phone", type: "text", placeholder: "+91 98401 23456", required: true },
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
    slug: "marigold-festive",
    name: "Marigold Festive",
    description:
      "Joyous celebration adorned with cascading marigold garlands, peacock archway motifs, and glowing terracotta lamps.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/tamil-classic/marigold_arch_bg.jpg",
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
      { id: "rsvp_phone", label: "RSVP Contact Phone", type: "text", placeholder: "+91 98401 23456", required: true },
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
    slug: "classical-gold",
    name: "Classical Gold",
    description:
      "Graceful classical wedding invitation adorned with royal gold filigree archway, divine Veena and Mridangam melodies.",
    category: "Classic",
    religion: "",
    language: "",
    price: 799,
    thumbnailUrl: "/images/tamil-classic/gold_veena_arch_bg.jpg",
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
      { id: "rsvp_phone", label: "RSVP Contact Phone", type: "text", placeholder: "+91 98401 23456", required: true },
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
    slug: "temple-heritage",
    name: "Temple Heritage",
    description:
      "Grand temple wedding invitation featuring carved stone architecture, sacred oil lamps, and cinematic gold foil reveal.",
    category: "Premium",
    religion: "",
    language: "",
    price: 999,
    thumbnailUrl: "/images/kovil/kovil_temple_entrance.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Sriya", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Karthik", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Temple Mandapam Venue",
        type: "textarea",
        placeholder: "Sri Krishna Mahal, 123, GST Road, Chromepet, Chennai - 600044",
        required: true,
      },
      {
        id: "quote",
        label: "Love Verse / Quote",
        type: "text",
        placeholder: "A beautiful beginning to forever.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Parents & Families",
        type: "text",
        placeholder: "The Krishnan and Natarajan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact Desk", type: "text", placeholder: "+91 98765 43210", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings for our sacred union.",
        required: false,
      },
    ],
  },
  {
    slug: "royal-palace",
    name: "Royal Palace",
    description:
      "Palace mandapam wedding invitation with carved heritage pillars, traditional scroll timeline, and gold filigree animations.",
    category: "Premium",
    religion: "",
    language: "",
    price: 999,
    thumbnailUrl: "/images/kalyana-mandapam/mandapam_hall_hero.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Nila", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Aravind", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Wedding Mandapam Venue",
        type: "textarea",
        placeholder: "Sri Krishna Mahal, 123, GST Road, Chromepet, Chennai - 600044",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "A beautiful beginning to forever.",
        required: false,
      },
      {
        id: "family_names",
        label: "Welcoming Parents & Families",
        type: "text",
        placeholder: "The Krishnan and Natarajan Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact Desk", type: "text", placeholder: "+91 98765 43210", required: true },
      {
        id: "custom_message",
        label: "Ceremonial Note",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings for our sacred union.",
        required: false,
      },
    ],
  },
  {
    slug: "heritage-courtyard",
    name: "Heritage Courtyard",
    description:
      "River heritage wedding invitation featuring ancestral wooden doorway reveal, brass deepams, and festive courtyard celebration.",
    category: "Premium",
    religion: "",
    language: "",
    price: 999,
    thumbnailUrl: "/images/konaseema/konaseema_door_hero.jpg",
    previewMusicUrl:
      "https://archive.org/download/r-12356661-1632393571-2601/01.%20Raag%20Bhimpalasi%20-%20Teen%20Taal.mp3",
    fields: [
      { id: "bride_name", label: "Bride Name", type: "text", placeholder: "Tejaswi", required: true },
      { id: "groom_name", label: "Groom Name", type: "text", placeholder: "Aditya", required: true },
      { id: "wedding_date", label: "Wedding Date & Time", type: "datetime", required: true },
      {
        id: "wedding_venue",
        label: "Heritage Mandapam Venue",
        type: "textarea",
        placeholder: "Godavari Heritage House, Riverfront Road, Ravulapalem",
        required: true,
      },
      {
        id: "quote",
        label: "Wedding Verse / Quote",
        type: "text",
        placeholder: "Two souls united in love and blessed with lifelong joy.",
        required: false,
      },
      {
        id: "family_names",
        label: "Inviting Families",
        type: "text",
        placeholder: "The Alluri & Dandu Families",
        required: false,
      },
      { id: "rsvp_phone", label: "RSVP Contact Phone", type: "text", placeholder: "+91 98480 12345", required: true },
      {
        id: "custom_message",
        label: "Invitation Message",
        type: "textarea",
        placeholder: "We seek your gracious presence and heartfelt blessings for our wedding celebration.",
        required: false,
      },
    ],
  },
];

export const getTemplateBySlug = (slug: string): TemplateDefinition | undefined => {
  let t = TEMPLATES.find((tpl) => tpl.slug === slug);
  if (!t) {
    const legacyAliases: Record<string, string> = {
      // Primary redirects from old names to new template slugs
      "kadhal-editorial": "classical-gold",
      "kalyana-mandapam": "royal-palace",
      "konaseema-kalyanam": "heritage-courtyard",
      "kovil-thirumanam": "temple-heritage",
      "mayura-palace": "palace-garden",
      "theertha-mandapam": "lotus-swans",
      "kamalam-kalyanam": "crimson-red",
      "marigold-vizha": "marigold-festive",

      // Historical name aliases & variants
      "pista-classic": "sage-classic",
      "mint-classic": "sage-classic",
      "emerald-classic": "sage-classic",
      "lilac-classic": "lavender-classic",
      "purple-classic": "lavender-classic",
      "wisteria-classic": "lavender-classic",
      "royal-classic": "red-classic",
      "classic-rose": "rose-classic",
      "swarna-rose": "rose-classic",
      "blush-classic": "rose-classic",
      "swarna-classic": "red-classic",
      "vinayaka-classic": "red-classic",
      "ganesha-classic": "red-classic",
      "shubha-classic": "red-classic",
      "classic-royal": "red-classic",
      "royal-garden": "palace-garden",
      "mayura-mandapam": "palace-garden",
      "peacock-classic": "mayura-classic",
      thiruvizha: "marigold-festive",
      vizha: "marigold-festive",
      kamalam: "crimson-red",
      padmam: "crimson-red",
      "padma-kalyanam": "crimson-red",
      "radha-krishna": "crimson-red",
      manamagan: "lotus-swans",
      "malligai-manam": "lotus-swans",
      mangalam: "temple-heritage",
      kadhal: "classical-gold",
      "thanjavur-heritage": "classical-gold",
      "chettinad-rajamaligai": "marigold-festive",
      "chettinad-vintage": "marigold-festive",
      "jasmine-romance": "lotus-swans",
      "temple-grandeur": "temple-heritage",
      "modern-tamil-minimal": "classical-gold",
      gopuram: "classical-gold",
      koyil: "temple-heritage",
      "royal-tamil": "temple-heritage",
      "temple-gold": "temple-heritage",
      "traditional-red": "royal-palace",
      "floral-luxury": "lotus-swans",
      "modern-minimal": "classical-gold",
      "royal-heritage": "temple-heritage",
      "elegant-muslim": "royal-palace",
      "modern-christian": "royal-palace",
      "luxury-floral": "lotus-swans",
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

  // Default dates and coordinates
  defaultData["wedding_date"] = new Date(Date.now() + 95 * 24 * 60 * 60 * 1000).toISOString();
  defaultData["reception_date"] = new Date(Date.now() + 95 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString();
  defaultData["gmap_coordinates"] = "";
  defaultData["slideshow_images"] =
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900, https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&q=80&w=900";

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


