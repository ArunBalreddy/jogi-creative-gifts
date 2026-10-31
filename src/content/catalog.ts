// The starting catalog, taken from @jogicreativegifts' Instagram posts. Once the shop is edited in
// /admin, the saved catalog replaces this one. Prices marked null show "Price on request".

export type OptionValue = { label: string; price?: number | null };
export type ProductOption = { name: string; values: OptionValue[] };

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** Starting price in rupees; null means "price on request". An option value's price overrides it. */
  price: number | null;
  /** Shown after the price, e.g. "onwards" or "each". */
  priceNote?: string;
  description: string;
  highlights: string[];
  options: ProductOption[];
  /** What the customer can type in: a name to print/engrave, and/or a message or instructions. */
  personalise: { name?: string; message?: string };
  /** How many photos to send on WhatsApp (0 = none needed). */
  photos: number;
  images: string[];
  badge?: string;
  featured?: boolean;
  hidden?: boolean;
  /** Original price (MRP), shown crossed out next to the price when it's higher. */
  mrp?: number | null;
  /** Slugs from OCCASIONS and RECIPIENTS, for "Shop by occasion" and "Shop for…". */
  occasions?: string[];
  recipients?: string[];
};

/** A customer review added by the shop in /admin (copied from WhatsApp, Google, etc.). */
export type Review = { id: string; name: string; place: string; rating: number; text: string; product: string };

export type Tag = { slug: string; name: string; emoji: string };

export const OCCASIONS: Tag[] = [
  { slug: "birthday", name: "Birthday", emoji: "🎂" },
  { slug: "anniversary", name: "Anniversary", emoji: "💞" },
  { slug: "wedding", name: "Wedding", emoji: "💍" },
  { slug: "love", name: "Love & Valentine's", emoji: "❤️" },
  { slug: "raksha-bandhan", name: "Raksha Bandhan", emoji: "🪢" },
  { slug: "baby", name: "Baby & Naming", emoji: "👶" },
  { slug: "parents", name: "Parents' Anniversary", emoji: "🙏" },
  { slug: "return-gifts", name: "Return Gifts", emoji: "🎁" },
  { slug: "corporate", name: "Corporate", emoji: "💼" },
  { slug: "memorial", name: "In Loving Memory", emoji: "🕯️" },
];

export const RECIPIENTS: Tag[] = [
  { slug: "mother", name: "Mother", emoji: "👩" },
  { slug: "father", name: "Father", emoji: "👨" },
  { slug: "wife", name: "Wife", emoji: "💃" },
  { slug: "husband", name: "Husband", emoji: "🤵" },
  { slug: "couple", name: "Couple", emoji: "💑" },
  { slug: "sister", name: "Sister", emoji: "👧" },
  { slug: "brother", name: "Brother", emoji: "👦" },
  { slug: "friend", name: "Friend", emoji: "🤝" },
  { slug: "kids", name: "Kids", emoji: "🧒" },
  { slug: "colleague", name: "Colleague", emoji: "🧑‍💼" },
];

export const BUDGETS = [99, 199, 499, 999];

export type Category = { slug: string; name: string; blurb: string; image: string };

export const FRAME_SIZES = ["8×12", "10×15", "12×18", "16×24"];

export const builtInCategories: Category[] = [
  { slug: "frames", name: "Photo Frames", blurb: "Classic, crystal, 3D and collage frames", image: "/products/crystal-frame.jpg" },
  { slug: "lamps", name: "Photo Lamps", blurb: "Your photo, softly glowing", image: "/products/heart-photo-lamp.jpg" },
  { slug: "rakhis", name: "Photo Rakhis", blurb: "Rakhis with your photo or name", image: "/products/photo-rakhi.jpg" },
  { slug: "personalised", name: "Personalised Gifts", blurb: "Name pens, keychains and combos", image: "/products/led-name-pen.jpg" },
  { slug: "kids", name: "Kids & School", blurb: "Book labels and baby keepsakes", image: "/products/book-labels.jpg" },
  { slug: "ai-videos", name: "AI Surprise Videos", blurb: "Emotional videos for weddings & birthdays", image: "/products/ai-surprise-video.jpg" },
];

const size = (prices?: (number | null)[]): ProductOption => ({
  name: "Size (inches)",
  values: FRAME_SIZES.map((label, i) => ({ label, price: prices?.[i] ?? null })),
});

const products: Product[] = [
  {
    slug: "crystal-frame",
    name: "Golden Patti Crystal Photo Frame",
    category: "frames",
    price: null,
    description:
      "Your favourite photo printed in HD on premium crystal with an elegant golden patti border. A luxury keepsake for weddings, anniversaries and birthdays.",
    highlights: ["HD photo enhancement", "Premium crystal finish", "Golden patti border", "Gift-ready packing"],
    options: [size()],
    personalise: { name: "Names / text on the frame (optional)", message: "Anything we should know?" },
    photos: 1,
    images: ["/products/crystal-frame.jpg"],
    badge: "Bestseller",
    featured: true,
  },
  {
    slug: "beading-crystal-frame",
    name: "Beading Crystal Photo Frame",
    category: "frames",
    price: null,
    description:
      "Crystal photo frame with a sparkling beaded border and custom poster-style design — perfect for wedding and engagement couples.",
    highlights: ["Custom poster design", "Beaded crystal border", "HD printing", "Sizes up to 16×24"],
    options: [size()],
    personalise: { name: "Couple names", message: "Wedding date or a line to print (optional)" },
    photos: 1,
    images: ["/products/beading-crystal-frame.jpg"],
    featured: true,
  },
  {
    slug: "photo-frame",
    name: "Classic Photo Frame",
    category: "frames",
    price: 99,
    priceNote: "onwards",
    description:
      "Wooden and synthetic frames in many colours and sizes. We print, enhance and frame your photo — old photos restored too.",
    highlights: ["Many frame styles", "Old photo restoration", "High-quality print"],
    options: [{ name: "Size (inches)", values: [{ label: "Small", price: 99 }, { label: "6×8", price: 299 }, ...size().values] }],
    personalise: { message: "Frame colour or any changes to the photo" },
    photos: 1,
    images: ["/products/photo-frame.jpg", "/products/family-frame.jpg"],
    badge: "From ₹99",
    featured: true,
  },
  {
    slug: "frame-6x8",
    name: "6×8 Photo Frame with Design",
    category: "frames",
    price: 299,
    description: "A 6×8 frame with a custom designed layout and text — “Sisters Forever”, “Best Friends”, family names and more.",
    highlights: ["Custom design & text", "Ready to gift"],
    options: [],
    personalise: { name: "Text on the frame", message: "Design idea (optional)" },
    photos: 2,
    images: ["/products/frame-6x8.jpg"],
  },
  {
    slug: "magical-photo-frame",
    name: "Magical Video Photo Frame",
    category: "frames",
    price: null,
    description:
      "Scan the photo with a phone and your video plays — a frame that “talks back”. A heart-touching surprise for parents and couples.",
    highlights: ["Scan to play your video", "Works on any smartphone", "Photo + video of your choice"],
    options: [size()],
    personalise: { message: "Which video should play?" },
    photos: 1,
    images: ["/products/magical-photo-frame.jpg"],
    badge: "New",
    featured: true,
  },
  {
    slug: "box-frame-3d",
    name: "3D Box Frame",
    category: "frames",
    price: null,
    description: "A deep 3D box frame with layered photo and name — lovely for baby milestones, birthdays and naming ceremonies.",
    highlights: ["Layered 3D effect", "Name in gold lettering", "Baby milestone favourite"],
    options: [],
    personalise: { name: "Name to print", message: "Date or occasion (optional)" },
    photos: 1,
    images: ["/products/box-frame-3d.jpg"],
  },
  {
    slug: "collage-frame",
    name: "Friends & Family Collage Frame",
    category: "frames",
    price: null,
    description: "Many memories in one frame — a custom collage for your gang, your family or a farewell.",
    highlights: ["Many photos, one frame", "Custom title & theme"],
    options: [size()],
    personalise: { name: "Title (e.g. Our Friendship Journey)" },
    photos: 10,
    images: ["/products/collage-frame.jpg"],
  },
  {
    slug: "wall-portrait-frame",
    name: "Large Wall Portrait Frame",
    category: "frames",
    price: null,
    description:
      "Big family and parents' portraits, beautifully edited and framed for the wall. We can combine photos and restore old ones.",
    highlights: ["Photo editing & combining", "Old photo restoration", "Large sizes"],
    options: [size()],
    personalise: { message: "Who should be in the photo and any edits" },
    photos: 1,
    images: ["/products/wall-portrait-frame.jpg"],
  },
  {
    slug: "photo-light-lamp",
    name: "Photo Sublimation Light Lamp",
    category: "lamps",
    price: null,
    description:
      "Turn your favourite photo into a glowing keepsake. Soft warm LED light behind a premium print — for weddings, anniversaries and baby memories.",
    highlights: ["Premium quality print", "Soft warm LED light", "Personalised with your photos"],
    options: [],
    personalise: { name: "Name / text (optional)" },
    photos: 1,
    images: ["/products/photo-light-lamp.jpg"],
    featured: true,
  },
  {
    slug: "heart-photo-lamp",
    name: "Heart Rose Photo Lamp",
    category: "lamps",
    price: null,
    description: "A heart-shaped LED lamp with roses and your couple photo — the perfect blend of light, roses and memories.",
    highlights: ["Heart shape with roses", "LED glow", "Couple photo"],
    options: [],
    personalise: { name: "Names (optional)" },
    photos: 1,
    images: ["/products/heart-photo-lamp.jpg"],
    badge: "Gift for couples",
    featured: true,
  },
  {
    slug: "photo-rakhi",
    name: "Customised Photo Rakhi",
    category: "rakhis",
    price: 49,
    priceNote: "onwards",
    description: "A rakhi with your brother's photo or your photo together. Offer: buy 4 photo rakhis, get 1 free.",
    highlights: ["Your photo on the rakhi", "Buy 4, get 1 free", "Ships all over India"],
    options: [{ name: "Type", values: [{ label: "Classic photo rakhi", price: 49 }, { label: "Premium photo rakhi", price: 100 }] }],
    personalise: { name: "Name on the rakhi (optional)" },
    photos: 1,
    images: ["/products/photo-rakhi.jpg"],
    badge: "Buy 4 get 1",
    featured: true,
  },
  {
    slug: "album-rakhi",
    name: "Album Rakhi (6 Photos)",
    category: "rakhis",
    price: 250,
    priceNote: "each",
    description:
      "A rakhi that opens into a tiny album of 6 photos. After Raksha Bandhan, use it as a keychain or fridge magnet and keep the memories.",
    highlights: ["6 photos of your choice", "Becomes a keychain or magnet", "Keepsake after the festival"],
    options: [],
    personalise: {},
    photos: 6,
    images: ["/products/album-rakhi.jpg"],
  },
  {
    slug: "resin-photo-rakhi",
    name: "Resin Photo Rakhi",
    category: "rakhis",
    price: null,
    description: "Your photo set in clear resin with pearls. Use it after the festival as a keychain (tag included) or a fridge magnet.",
    highlights: ["Clear resin finish", "Keychain tag included", "Reusable as a magnet"],
    options: [],
    personalise: {},
    photos: 1,
    images: ["/products/resin-photo-rakhi.jpg"],
  },
  {
    slug: "led-name-pen",
    name: "Personalised LED Name Pen",
    category: "personalised",
    price: null,
    description: "Three in one: a smooth writing pen, a glowing LED name engraving and a touch stylus for your phone.",
    highlights: ["LED glowing name", "Mobile touch stylus", "Great for return & corporate gifts"],
    options: [],
    personalise: { name: "Name to engrave" },
    photos: 0,
    images: ["/products/led-name-pen.jpg"],
    featured: true,
  },
  {
    slug: "name-gift-combo",
    name: "Premium Name Gift Combo",
    category: "personalised",
    price: null,
    description: "A name-engraved pen, a personalised wallet and a name keychain in one premium gift box — for him, for birthdays and anniversaries.",
    highlights: ["Engraved pen", "Personalised wallet", "Name keychain", "Premium gift box"],
    options: [],
    personalise: { name: "Name to engrave" },
    photos: 0,
    images: ["/products/gift-unboxing.jpg"],
    badge: "Gift box",
  },
  {
    slug: "labubu-keychain",
    name: "Labubu Keychain",
    category: "personalised",
    price: 119,
    description: "Your keys just found their cutest buddy. Labubu keychains in many colours.",
    highlights: ["Many colours", "Cute return gift"],
    options: [{ name: "Colour", values: ["Pink", "Blue", "Peach", "Surprise me"].map((label) => ({ label, price: 119 })) }],
    personalise: {},
    photos: 0,
    images: ["/products/labubu-keychain.jpg"],
  },
  {
    slug: "pen-stand-calendar",
    name: "Customised Pen Stand with Calendar",
    category: "personalised",
    price: null,
    description: "A sleek desk pen stand with a calendar, personalised with your name or company logo. A royal look for any workspace.",
    highlights: ["Name or company logo", "Built-in calendar", "Corporate gifting"],
    options: [],
    personalise: { name: "Name or company name", message: "Send your logo in WhatsApp" },
    photos: 0,
    images: [],
  },
  {
    slug: "book-labels",
    name: "Personalised Book Labels",
    category: "kids",
    price: null,
    description: "Your child's photo + subject theme = amazing book labels. School-ready subject-wise stickers with name, class and section.",
    highlights: ["Child's photo & name", "Subject-wise designs", "School-ready"],
    options: [],
    personalise: { name: "Child's name, class & school" },
    photos: 1,
    images: ["/products/book-labels.jpg"],
  },
  {
    slug: "ai-surprise-video",
    name: "AI Surprise Video",
    category: "ai-videos",
    price: null,
    description:
      "Emotional AI videos from your photos — bring loved ones who are no longer with us into your wedding, or surprise someone on a birthday or cradle ceremony. 150+ videos delivered by JOGI Edits.",
    highlights: ["Wedding memory & tribute videos", "Birthday & cradle ceremony surprises", "Delivered on WhatsApp"],
    options: [
      {
        name: "Occasion",
        values: ["Wedding memory video", "Birthday surprise", "Cradle ceremony", "Anniversary", "Other"].map((label) => ({ label })),
      },
    ],
    personalise: { name: "Names in the video", message: "Tell us the story & the date you need it" },
    photos: 3,
    images: ["/products/ai-surprise-video.jpg"],
    badge: "150+ delivered",
    featured: true,
  },
];

// Starting tags for "Shop by occasion" / "Shop for…"; editable per product in /admin.
const tags: Record<string, [occasions: string[], recipients: string[]]> = {
  "crystal-frame": [["wedding", "anniversary", "birthday"], ["couple", "wife", "husband", "mother", "father"]],
  "beading-crystal-frame": [["wedding", "anniversary"], ["couple", "wife", "husband"]],
  "photo-frame": [["birthday", "anniversary", "parents", "memorial"], ["mother", "father", "friend", "sister", "brother"]],
  "frame-6x8": [["birthday", "love"], ["sister", "friend", "couple"]],
  "magical-photo-frame": [["anniversary", "parents", "birthday", "memorial"], ["mother", "father", "couple"]],
  "box-frame-3d": [["baby", "birthday"], ["kids"]],
  "collage-frame": [["birthday"], ["friend", "sister", "brother"]],
  "wall-portrait-frame": [["parents", "anniversary", "memorial"], ["mother", "father"]],
  "photo-light-lamp": [["anniversary", "birthday", "baby", "wedding"], ["couple", "wife", "husband", "mother"]],
  "heart-photo-lamp": [["love", "anniversary", "wedding"], ["couple", "wife", "husband"]],
  "photo-rakhi": [["raksha-bandhan"], ["brother"]],
  "album-rakhi": [["raksha-bandhan"], ["brother"]],
  "resin-photo-rakhi": [["raksha-bandhan"], ["brother"]],
  "led-name-pen": [["return-gifts", "corporate", "birthday"], ["colleague", "friend", "brother", "father", "kids"]],
  "name-gift-combo": [["birthday", "anniversary"], ["husband", "father", "brother"]],
  "labubu-keychain": [["return-gifts", "birthday"], ["friend", "sister", "kids"]],
  "pen-stand-calendar": [["corporate"], ["colleague", "father"]],
  "book-labels": [["return-gifts"], ["kids"]],
  "ai-surprise-video": [["wedding", "birthday", "baby", "memorial"], ["couple", "mother", "father"]],
};

export const builtInProducts: Product[] = products.map((p) => ({
  ...p,
  occasions: tags[p.slug]?.[0] ?? [],
  recipients: tags[p.slug]?.[1] ?? [],
}));
