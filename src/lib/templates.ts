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
  venue: string;
}

export function parseTimelineEvents(raw?: string | any[]): TimelineEvent[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {}
  
  if (typeof raw === "string") {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      return lines.map((l, i) => {
        const parts = l.split("|").map((p) => p.trim());
        return {
          id: `evt-${i + 1}`,
          title: parts[0] || `Program ${i + 1}`,
          subtitle: "",
          date: parts[1] || "",
          time: "",
          venue: parts[2] || "",
        };
      });
    }
  }
  return [];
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
  defaultData["gmap_coordinates"] = "Sri Krishna Mahal Chromepet Chennai";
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

