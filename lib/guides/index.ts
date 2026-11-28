// Buying and selling guides. Plain content files in the repo (no CMS yet).
// Keep advice general and accurate; avoid quoting fees or rules that change often.

export type GuideBlock = { type: "p"; text: string } | { type: "list"; items: string[] };
export type Guide = {
  category: keyof typeof GUIDE_CATEGORIES;
  slug: string;
  title: string;
  description: string;
  updated: string;
  sections: { heading: string; blocks: GuideBlock[] }[];
  faqs: { q: string; a: string }[];
};

export const GUIDE_CATEGORIES = {
  buying: { name: "Buying a car", description: "Checklists and tips for buying a new or used car in the UAE." },
  selling: { name: "Selling a car", description: "How to price, present and sell your car quickly and safely." },
  finance: { name: "Car finance", description: "Loans, down payments and running costs explained." },
} as const;

const p = (text: string): GuideBlock => ({ type: "p", text });
const list = (...items: string[]): GuideBlock => ({ type: "list", items });

export const GUIDES: Guide[] = [
  {
    category: "buying",
    slug: "used-car-buying-checklist",
    title: "Used car buying checklist for the UAE",
    description: "What to check before you buy a used car in the UAE: paperwork, service history, inspection and a safe way to pay.",
    updated: "2026-11-28",
    sections: [
      { heading: "Before you see the car", blocks: [
        p("Set a budget that includes registration, insurance and a pre-purchase inspection, not only the price of the car."),
        list("Compare similar cars by year, mileage and regional spec.", "Ask the seller for the mileage, service history and whether the car has had any accidents.", "Ask whether there is any outstanding car loan, because the bank must release the car before it can be transferred."),
      ] },
      { heading: "At the viewing", blocks: [
        list("See the car in daylight and check the paint for colour differences that suggest repairs.", "Check the tyres, including the manufacture date printed on the sidewall.", "Start the engine from cold and listen for knocks or rattles.", "Test the air conditioning on full: it matters in UAE summers.", "Make sure the chassis number on the car matches the registration card."),
      ] },
      { heading: "Get an independent inspection", blocks: [
        p("A pre-purchase inspection at an approved test centre or an independent garage can find problems you can't see, such as hidden accident repairs or gearbox faults. A genuine seller will not object."),
      ] },
      { heading: "Paying safely", blocks: [
        list("Never pay a deposit for a car you haven't seen in person.", "Pay by bank transfer or manager's cheque rather than large amounts of cash.", "Complete the ownership transfer together at the authority or an approved centre, and only hand over the full payment when the transfer is done."),
      ] },
    ],
    faqs: [
      { q: "Should I buy a GCC spec car?", a: "GCC spec cars are built for the region's heat and are supported by local dealers, which usually makes servicing and resale easier. Imported cars can be good value but check their history carefully." },
      { q: "What if the car still has a loan on it?", a: "The seller's bank must issue a clearance before the car can be transferred to you. Don't pay in full until the loan is settled and the transfer is complete." },
    ],
  },
  {
    category: "buying",
    slug: "gcc-spec-vs-imported-cars",
    title: "GCC spec vs imported cars: what's the difference?",
    description: "GCC, American, Japanese and European spec cars explained, and what each means for buyers in the UAE.",
    updated: "2026-11-28",
    sections: [
      { heading: "What GCC spec means", blocks: [
        p("A GCC spec car was built for sale in the Gulf. Manufacturers usually fit stronger cooling, more powerful air conditioning and better dust protection, and the car is covered by the local dealer's warranty and service network."),
      ] },
      { heading: "Imported specs", blocks: [
        p("Many cars in the UAE were first sold in North America, Japan or Europe and then imported. They can cost less, but you should check:"),
        list("Whether the car was ever declared a total loss or rebuilt.", "Whether the local dealer will service it and honour any warranty.", "That the odometer reading matches the car's history and condition."),
      ] },
      { heading: "Which should you choose?", blocks: [
        p("If you want simple servicing and stronger resale value, GCC spec is the safer choice. An imported car can be fine value if its history is clean and you've had it inspected."),
      ] },
    ],
    faqs: [
      { q: "Does regional spec affect resale value?", a: "Usually, yes. GCC spec cars with a dealer service history tend to be easier to sell in the UAE." },
    ],
  },
  {
    category: "selling",
    slug: "how-to-sell-your-car-fast",
    title: "How to sell your car fast in the UAE",
    description: "Price it right, write a clear listing, take good photos and handle buyers safely.",
    updated: "2026-11-28",
    sections: [
      { heading: "Price it right", blocks: [
        p("Search for the same make, model and year with similar mileage and spec. Pricing slightly below the cars around you usually brings the most enquiries in the first few days."),
      ] },
      { heading: "Write a clear listing", blocks: [
        list("State the regional spec, mileage and whether it's under warranty or service contract.", "Mention the service history and any recent work, such as new tyres or a battery.", "Be honest about scratches or faults: buyers trust listings that are upfront."),
      ] },
      { heading: "Prepare the paperwork", blocks: [
        list("Have the registration card ready.", "If you have a car loan, ask your bank how to settle it and get a clearance letter.", "Gather service records and spare keys."),
      ] },
      { heading: "Meet buyers safely", blocks: [
        p("Meet in a public place during the day, go with the buyer on test drives, and complete the transfer together before handing over the keys."),
      ] },
    ],
    faqs: [
      { q: "How long does it take to sell a car?", a: "Well-priced popular models often sell within a couple of weeks. Rare or high-priced cars can take longer." },
      { q: "Is it free to list my car?", a: "Yes, private sellers can list a car for free on our site." },
    ],
  },
  {
    category: "selling",
    slug: "how-to-photograph-your-car",
    title: "How to photograph your car for a listing",
    description: "Simple tips for photos that get more clicks and enquiries.",
    updated: "2026-11-28",
    sections: [
      { heading: "Light and location", blocks: [
        p("Shoot in soft daylight, early morning or late afternoon, in front of a plain background. Avoid harsh midday sun and busy car parks."),
      ] },
      { heading: "The shots buyers want", blocks: [
        list("Front three-quarter view (use it as the main photo).", "Both sides, the rear and the front.", "Dashboard with the engine running to show the mileage and no warning lights.", "Front and rear seats, boot and wheels.", "Close-ups of any damage, so there are no surprises."),
      ] },
      { heading: "Final touches", blocks: [
        p("Wash and vacuum the car first, remove personal items and hold the phone horizontally. Eight to fifteen clear photos is a good target."),
      ] },
    ],
    faqs: [],
  },
  {
    category: "finance",
    slug: "car-loan-basics",
    title: "Car loan basics in the UAE",
    description: "Down payments, flat vs reducing rates and what to compare before you sign a car loan.",
    updated: "2026-11-28",
    sections: [
      { heading: "Down payment", blocks: [
        p("Banks in the UAE usually ask for a down payment, commonly around 20% of the car's price. A bigger down payment lowers your monthly payment and total interest."),
      ] },
      { heading: "Flat rate vs reducing rate", blocks: [
        p("Many car loans are quoted as a flat rate, where interest is charged on the original amount for the whole term. A reducing-balance rate charges interest only on what you still owe. The same headline number costs more as a flat rate, so always compare like with like."),
      ] },
      { heading: "What to compare", blocks: [
        list("The total amount you'll repay, not only the monthly payment.", "Processing fees and early settlement charges.", "Whether insurance must be bought through the bank.", "The maximum term the bank offers."),
      ] },
      { heading: "Try the numbers", blocks: [
        p("Use our car loan calculator to compare terms and rates before you speak to a bank."),
      ] },
    ],
    faqs: [
      { q: "Can I settle my car loan early?", a: "Usually yes, but banks may charge an early settlement fee. Ask before you sign." },
    ],
  },
];

export function guidePath(g: Pick<Guide, "category" | "slug">) {
  return `/car-guides/${g.category}/${g.slug}/`;
}
