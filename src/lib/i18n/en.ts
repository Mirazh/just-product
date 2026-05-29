import { APP_NAME } from "@/lib/constants";

/**
 * English dictionary. To add Russian later: create `ru.ts` with the same shape,
 * register it in `index.ts`, and (optionally) add a `[lang]` route segment.
 * Product-specific copy stays data-driven; this only covers chrome + marketing.
 */
export const en = {
  nav: {
    signIn: "Sign in",
    getStarted: "Get started",
    dashboard: "Dashboard",
  },
  landing: {
    hero: {
      eyebrow: "For Instagram & handmade sellers",
      title: "Create a beautiful product page in 2 minutes",
      subtitle:
        "For Instagram sellers who want to send customers one clear link instead of answering the same questions again and again.",
      cta: "Create your first page",
      secondary: "See a live example",
    },
    how: {
      title: "How it works",
      steps: [
        {
          title: "Upload product photos",
          body: "Add up to 5 photos of your item — no studio needed.",
        },
        {
          title: "Add price and details",
          body: "Materials, size, delivery, production time and your contact.",
        },
        {
          title: "Get a shareable page",
          body: "Publish and send one clean link to any buyer, anywhere.",
        },
      ],
    },
    audience: {
      title: "Made for small makers",
      subtitle:
        "If you sell through Instagram, Telegram or WhatsApp, this is for you.",
      items: [
        "Handmade sellers",
        "Decor makers",
        "Jewelry sellers",
        "Cake makers",
        "Flower artists",
        "Resin artists",
        "Candle makers",
        "Small Instagram shops",
      ],
    },
    benefits: {
      title: "Why sellers love it",
      items: [
        {
          title: "Fewer repeated questions",
          body: "Price, size, delivery and FAQ are answered on the page.",
        },
        {
          title: "Your product looks premium",
          body: "A clean boutique layout that you're proud to share.",
        },
        {
          title: "Easy to share anywhere",
          body: "One link for Direct, WhatsApp, Telegram and chats.",
        },
        {
          title: "No website needed",
          body: "No builder, no domain, no setup headaches.",
        },
      ],
    },
    pricing: {
      title: "Simple pricing",
      subtitle: "Start free. Upgrade when your shop grows.",
      note: "Billing is not enabled yet — this is a preview of plans.",
      plans: [
        {
          name: "Free",
          price: "€0",
          period: "forever",
          features: ["3 product pages", "AI-generated copy", "Shareable links"],
          cta: "Start for free",
          highlighted: false,
        },
        {
          name: "Starter",
          price: "€9",
          period: "per month",
          features: [
            "Up to 20 active pages",
            "AI-generated copy",
            "Priority support",
          ],
          cta: "Coming soon",
          highlighted: true,
        },
      ],
    },
  },
  publicPage: {
    whyTitle: "Why people choose it",
    perfectForTitle: "Perfect for",
    detailsTitle: "Product details",
    faqTitle: "FAQ",
    finalEyebrow: "Interested in this item?",
    finalTitle: "Message the seller",
    finalBody:
      "Message the seller to check availability, delivery, or custom options.",
    quickFacts: {
      size: "Size",
      production: "Production",
      delivery: "Delivery",
      material: "Material",
    },
    details: {
      material: "Material",
      size: "Size",
      availability: "Availability",
      production: "Production time",
      delivery: "Delivery",
      payment: "Payment",
      paymentNote: "Arranged directly with the seller after you message.",
    },
  },
  footer: {
    createdWith: `Created with ${APP_NAME}`,
    tagline: "Beautiful product pages for sellers.",
  },
} as const;
