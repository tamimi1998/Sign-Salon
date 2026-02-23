export type ServicePrice = number | string;

export type ServiceItem = {
  id: string;
  name: string;
  price: ServicePrice;
};

export type ServiceSubcategory = {
  name: string;
  items: ServiceItem[];
};

export type ServiceCategory = {
  category: string;
  subcategories: ServiceSubcategory[];
};

type RawServiceItem = Omit<ServiceItem, "id">;
type RawServiceSubcategory = {
  name: string;
  items: RawServiceItem[];
};
type RawServiceCategory = {
  category: string;
  subcategories: RawServiceSubcategory[];
};

function withServiceIds(categories: RawServiceCategory[]): ServiceCategory[] {
  const seen = new Map<string, number>();
  return categories.map((category) => ({
    category: category.category,
    subcategories: category.subcategories.map((sub) => ({
      name: sub.name,
      items: sub.items.map((item) => {
        const baseId = `${category.category}::${sub.name}::${item.name}`;
        const count = (seen.get(baseId) ?? 0) + 1;
        seen.set(baseId, count);
        return {
          id: count === 1 ? baseId : `${baseId}::${count}`,
          name: item.name,
          price: item.price,
        };
      }),
    })),
  }));
}

const RAW_SERVICES: RawServiceCategory[] = [
  {
    category: "Hair Removal",
    subcategories: [
      {
        name: "Threading",
        items: [
          { name: "Upper Lip", price: 1 },
          { name: "Eyebrows", price: 2 },
          { name: "Face", price: 5 },
          { name: "Side Burns", price: 1 },
        ],
      },
      {
        name: "Wax",
        items: [
          { name: "Upper Lip", price: 2 },
          { name: "Face", price: 6 },
          { name: "Nose", price: 2 },
          { name: "Arms", price: 3 },
          { name: "Legs", price: 3 },
        ],
      },
      {
        name: "Brows",
        items: [
          { name: "Eyebrow Tint", price: 2 },
          { name: "Eyebrow Lamination", price: 20 },
        ],
      },
    ],
  },
  {
    category: "Nails",
    subcategories: [
      {
        name: "Builder / Gel Systems",
        items: [
          { name: "Builder Without Extension", price: 15 },
          { name: "Builder With Extension", price: 25 },
          { name: "Builder Maintenance", price: 10 },
          { name: "Builder Removal or Soft Gel", price: 10 },
          { name: "Soft Gel", price: 20 },
          { name: "Fiber Base", price: 5 },
          { name: "Rubber Base", price: 8 },
          { name: "Rubber Base Removal", price: 4 },
        ],
      },
      {
        name: "Plastic Extensions",
        items: [
          { name: "Plastic Nail Extension", price: 10 },
          { name: "Plastic Extension Repair (per nail)", price: 1 },
          { name: "Plastic Extension Removal", price: 4 },
        ],
      },
      {
        name: "Manicure / Pedicure",
        items: [
          { name: "Basic Manicure", price: 4 },
          { name: "Basic Pedicure", price: 5 },
          { name: "Sign’s Mani + Pedi", price: 10 },
          { name: "Rituals Mani + Pedi", price: 15 },
        ],
      },
      {
        name: "Add-ons",
        items: [
          { name: "Quick Fix", price: 3 },
          { name: "Cut N File", price: 2 },
          { name: "Foot Scrub", price: 3 },
          { name: "Nail Polish", price: 1 },
          { name: "French Nail Polish", price: 3 },
          { name: "French Gel Polish", price: 10 },
          { name: "Gel Polish", price: 8 },
          { name: "Cat Eye", price: 8 },
          { name: "Chrome", price: 3 },
          { name: "Gel Remover", price: 3 },
          { name: "Nail Art (per nail)", price: 1 },
        ],
      },
    ],
  },
  {
    category: "Hair",
    subcategories: [
      {
        name: "Something for your roots",
        items: [
          { name: "Shea Scrub", price: 3 },
          { name: "Tea Tree Scrub", price: 5 },
          { name: "Aloe Vera", price: 3 },
          { name: "Sign’s Signature Oil", price: 4 },
          { name: "Sidir", price: 6 },
        ],
      },
      {
        name: "Haircut",
        items: [
          { name: "Haircut", price: 8 },
          { name: "Hair Trim", price: 5 },
          { name: "Bangs", price: 3 },
        ],
      },
      {
        name: "Hair Colouring",
        items: [
          { name: "Roots", price: 10 },
          { name: "Hair Colour Protection", price: 10 },
          { name: "Rinsage (Short)", price: 15 },
          { name: "Rinsage (Long)", price: 20 },
          { name: "Full Colour (Short)", price: 25 },
          { name: "Full Colour (Medium)", price: 35 },
          { name: "Full Colour (Long)", price: 45 },
        ],
      },
      {
        name: "Hair Treatments",
        items: [
          { name: "NOU NOU Treatment", price: 15 },
          { name: "Ice Mask", price: 10 },
          { name: "Teia Mask", price: 10 },
          { name: "Nashi Filler Therapy", price: 20 },
          { name: "Goldwell Rich Repair", price: 15 },
          { name: "K18", price: 18 },
          { name: "Caviar", price: 10 },
          { name: "Fino Premium Touch", price: 8 },
          { name: "Tea Tree", price: 10 },
          { name: "L’Oreal Prolonger", price: 7 },
          { name: "Shea Moisture Jamaican Castor Oil", price: 7 },
          { name: "Natural Hair Mask", price: 5 },
        ],
      },
      {
        name: "Hair Styling",
        items: [
          { name: "Blowdry (Short)", price: 5 },
          { name: "Blowdry (Medium)", price: 6 },
          { name: "Blowdry (Long)", price: 7 },
          { name: "Sign’s Blowout / Brushwavy (Short)", price: 6 },
          { name: "Sign’s Blowout / Brushwavy (Medium)", price: 7 },
          { name: "Sign’s Blowout / Brushwavy (Long)", price: 8 },
          { name: "Wavy (Short)", price: 8 },
          { name: "Wavy (Medium)", price: 9 },
          { name: "Wavy (Long)", price: 10 },
          { name: "Hairstyle", price: 15 },
          { name: "Hair Extensions", price: "FROM 1 KD" },
          { name: "French Braid", price: 3 },
        ],
      },
      {
        name: "Hair Wash",
        items: [
          { name: "Hair Wash", price: 1 },
          { name: "Nashi Purple Shampoo and Conditioner", price: 5 },
        ],
      },
    ],
  },
];

export const SERVICES: ServiceCategory[] = withServiceIds(RAW_SERVICES);
