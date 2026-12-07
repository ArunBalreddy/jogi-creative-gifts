// Business details shown across the site. Shop settings that change often (WhatsApp number,
// announcement, offer banner) are editable in /admin → Shop settings; these are the defaults.

export const site = {
  name: "JOGI Creative Gifts",
  owner: "Karthik Jogi",
  tagline: "Where Every Gift Tells a Story",
  description:
    "Customised photo frames, crystal frames, photo lamps, photo rakhis, name pens and personalised gifts — made in Tandur and delivered all over India. Order on WhatsApp.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://jogi-creative-gifts.vercel.app",
  phoneDisplay: "96425 68410",
  /** WhatsApp number in international format, digits only. */
  whatsapp: "919642568410",
  address: {
    line: "Shivaji Chowk to VVHS Road",
    city: "Tandur",
    district: "Vikarabad",
    state: "Telangana",
  },
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=JOGI+Creative+Gifts+Shivaji+Chowk+Tandur+Telangana",
  instagram: "https://www.instagram.com/jogicreativegifts/",
  facebook: "https://www.facebook.com/profile.php?id=61577768154638",
  edits: "https://www.instagram.com/jogiedits03/",
  youtube: "https://www.youtube.com/@jogieditsjogi",
};

export type HeroCard = {
  /** Product the card opens (its main photo and name are used unless set below). */
  product: string;
  /** Optional photo just for the home page; empty = the product's main photo. */
  image: string;
  /** Optional caption under the photo; empty = the product name. */
  caption: string;
};

/** The top section of the home page, editable in /admin → Home page. */
export type HeroContent = {
  eyebrow: string;
  title: string;
  /** Second part of the headline, shown in teal italics. */
  titleAccent: string;
  text: string;
  telugu: string;
  /** Yellow sticker on the photos, e.g. "From ₹49"; empty = hidden. */
  badge: string;
  stats: { value: string; label: string }[];
  cards: HeroCard[];
};

export const defaultHero: HeroContent = {
  eyebrow: "Made in Tandur · Delivered all over India",
  title: "Where every gift",
  titleAccent: "tells a story",
  text: "Photo frames, crystal frames, photo lamps, rakhis and name gifts — personalised with your photos and made with love by Karthik Jogi and team.",
  telugu: "మీ ఫోటో పంపండి — మేము మీ కోసం ప్రత్యేకంగా తయారు చేస్తాం!",
  badge: "From ₹49",
  stats: [
    { value: "150+", label: "AI videos delivered" },
    { value: "₹49", label: "gifts start from" },
    { value: "All India", label: "courier delivery" },
  ],
  cards: [
    { product: "crystal-frame", image: "", caption: "" },
    { product: "heart-photo-lamp", image: "", caption: "" },
    { product: "photo-rakhi", image: "", caption: "" },
  ],
};

export type ShopSettings = {
  /** Thin strip above the header; empty hides it. */
  announcement: string;
  /** Big promo banner on the homepage; empty title hides it. */
  offer: { title: string; text: string; productSlug: string };
  whatsapp: string;
  /** Optional gift wrap offered on every product; price null = "price confirmed in chat". */
  giftWrap: { enabled: boolean; price: number | null };
  /** true: customers' reviews go live as soon as they're sent; false: they wait for the admin to publish them. */
  reviewsAutoPublish: boolean;
  hero: HeroContent;
};

export const defaultSettings: ShopSettings = {
  announcement: "🚚 Delivery all over India · Prepaid orders only (no COD) · Send your photo on WhatsApp",
  offer: {
    title: "Photo Rakhi offer — buy 4, get 1 free",
    text: "Customised photo rakhis from ₹49. Send us your favourite photo and we'll make it in a day.",
    productSlug: "photo-rakhi",
  },
  whatsapp: site.whatsapp,
  giftWrap: { enabled: true, price: null },
  reviewsAutoPublish: false,
  hero: defaultHero,
};

export const steps = [
  { title: "Pick your gift", text: "Choose a product, size and the name or message you want on it." },
  { title: "Send it on WhatsApp", text: "Your order opens in WhatsApp, ready to send. Attach your photos in the same chat." },
  { title: "Approve the design", text: "We share a preview of your gift. Pay by UPI once you're happy with it." },
  { title: "Delivered to you", text: "Pick it up at our Tandur shop, or we courier it anywhere in India." },
];

export const faqs = [
  {
    q: "How do I send my photos?",
    a: "After you tap “Order on WhatsApp”, your order details open in WhatsApp. Send the photos in the same chat — original, full-size photos give the best print.",
  },
  {
    q: "Do you deliver outside Tandur?",
    a: "Yes, we courier all over India. Delivery charges depend on the size of the gift and are confirmed in chat before you pay.",
  },
  {
    q: "How do I pay?",
    a: "UPI (GPay, PhonePe, Paytm) or bank transfer, after you approve the design. We don't take cash on delivery.",
  },
  {
    q: "How long does it take?",
    a: "Most gifts are ready in 1–3 days. Crystal frames, lamps and large frames can take a little longer. Need it urgently? Tell us the date in your order.",
  },
  {
    q: "Can I see the design before it's made?",
    a: "Yes. For every customised gift we send you a preview on WhatsApp, and we only print once you approve it.",
  },
];
