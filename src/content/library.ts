import type { Founder, FounderGroup } from "./types";

/**
 * The 45 people in the full 50-person library whose case studies are still in research.
 * Roles are written to be accurate (founder vs co-founder vs investor vs executive).
 * Status "in-research" pages show the wall shell and an honest "research in progress" note.
 * To publish one: create src/content/founders/<slug>.ts with chapters + sources, then register it in index.ts.
 */
export type Stub = [slug: string, name: string, wallName: string, role: string, companies: string[], industry: string, group: FounderGroup];

export const stubs: Stub[] = [
  // GROUP A — Technology & business icons
  ["bill-gates", "Bill Gates", "GATES", "Co-founder of Microsoft (with Paul Allen)", ["Traf-O-Data", "Microsoft"], "Technology", "A"],
  ["jeff-bezos", "Jeff Bezos", "BEZOS", "Founder of Amazon", ["Amazon"], "E-commerce", "A"],
  ["elon-musk", "Elon Musk", "MUSK", "Co-founder of Zip2 and X.com (later PayPal); founder of SpaceX; early investor, then CEO, of Tesla", ["Zip2", "X.com / PayPal", "SpaceX", "Tesla"], "Technology & aerospace", "A"],
  ["warren-buffett", "Warren Buffett", "BUFFETT", "Investor; chairman and CEO of Berkshire Hathaway (not a startup founder)", ["Buffett Partnership", "Berkshire Hathaway"], "Investing", "A"],
  ["howard-schultz", "Howard Schultz", "SCHULTZ", "Founder of Il Giornale; bought Starbucks in 1987 and led it as CEO (not Starbucks' original founder)", ["Il Giornale", "Starbucks"], "Food & beverage", "A"],
  ["michael-dell", "Michael Dell", "DELL", "Founder of Dell Technologies", ["PC's Limited", "Dell"], "Technology", "A"],
  ["sam-walton", "Sam Walton", "WALTON", "Founder of Walmart", ["Ben Franklin franchise", "Walmart"], "Retail", "A"],
  ["masayoshi-son", "Masayoshi Son", "SON", "Founder of SoftBank", ["SoftBank"], "Technology & investing", "A"],
  // GROUP B — Rejection, persistence & reinvention
  ["henry-ford", "Henry Ford", "FORD", "Founder of Ford Motor Company", ["Detroit Automobile Company", "Henry Ford Company", "Ford Motor Company"], "Automotive", "B"],
  ["james-dyson", "James Dyson", "DYSON", "Founder of Dyson", ["Ballbarrow", "Dyson"], "Engineering", "B"],
  ["soichiro-honda", "Soichiro Honda", "HONDA", "Founder of Honda Motor Co.", ["Tokai Seiki", "Honda"], "Automotive", "B"],
  ["oprah-winfrey", "Oprah Winfrey", "OPRAH", "Media executive; founder of Harpo Productions", ["Harpo Productions", "OWN"], "Media", "B"],
  ["melanie-perkins", "Melanie Perkins", "PERKINS", "Co-founder of Canva (with Cliff Obrecht and Cameron Adams)", ["Fusion Books", "Canva"], "Software", "B"],
  ["brian-chesky", "Brian Chesky", "CHESKY", "Co-founder of Airbnb", ["Airbnb"], "Travel & marketplaces", "B"],
  ["stewart-butterfield", "Stewart Butterfield", "BUTTERFIELD", "Co-founder of Flickr and Slack", ["Ludicorp / Flickr", "Tiny Speck", "Slack"], "Software", "B"],
  // GROUP C — Building businesses against the odds
  ["madam-cj-walker", "Madam C. J. Walker", "WALKER", "Founder of the Madam C. J. Walker Manufacturing Company", ["Madam C. J. Walker Manufacturing Co."], "Beauty", "C"],
  ["estee-lauder", "Estée Lauder", "LAUDER", "Co-founder of Estée Lauder Companies (with Joseph Lauder)", ["Estée Lauder Companies"], "Beauty", "C"],
  ["phil-knight", "Phil Knight", "KNIGHT", "Co-founder of Blue Ribbon Sports / Nike (with Bill Bowerman)", ["Blue Ribbon Sports", "Nike"], "Apparel", "C"],
  ["ray-kroc", "Ray Kroc", "KROC", "Franchise agent who built and later bought McDonald's (not its original founder)", ["Multimixer sales", "McDonald's"], "Restaurants", "C"],
  ["dhirubhai-ambani", "Dhirubhai Ambani", "AMBANI", "Founder of Reliance Industries", ["Reliance Commercial Corporation", "Reliance Industries"], "Industrials", "C"],
  ["kiran-mazumdar-shaw", "Kiran Mazumdar-Shaw", "MAZUMDAR-SHAW", "Founder of Biocon", ["Biocon"], "Biotech", "C"],
  ["narayana-murthy", "N. R. Narayana Murthy", "MURTHY", "Co-founder of Infosys", ["Softronics", "Infosys"], "IT services", "C"],
  ["ingvar-kamprad", "Ingvar Kamprad", "KAMPRAD", "Founder of IKEA", ["IKEA"], "Retail", "C"],
  ["yvon-chouinard", "Yvon Chouinard", "CHOUINARD", "Founder of Chouinard Equipment and Patagonia", ["Chouinard Equipment", "Patagonia"], "Apparel", "C"],
  ["anita-roddick", "Anita Roddick", "RODDICK", "Founder of The Body Shop", ["The Body Shop"], "Beauty & retail", "C"],
  // GROUP D — Startup failures, pivots & comebacks
  ["jan-koum", "Jan Koum", "KOUM", "Co-founder of WhatsApp (with Brian Acton)", ["WhatsApp"], "Software", "D"],
  ["drew-houston", "Drew Houston", "HOUSTON", "Co-founder of Dropbox (with Arash Ferdowsi)", ["Accolade Online", "Dropbox"], "Software", "D"],
  ["evan-williams", "Evan Williams", "WILLIAMS", "Co-founder of Pyra Labs (Blogger), Twitter and Medium", ["Pyra Labs / Blogger", "Odeo", "Twitter", "Medium"], "Media & software", "D"],
  ["reid-hoffman", "Reid Hoffman", "HOFFMAN", "Co-founder of SocialNet and LinkedIn", ["SocialNet", "PayPal (executive)", "LinkedIn"], "Software", "D"],
  ["kevin-plank", "Kevin Plank", "PLANK", "Founder of Under Armour", ["Under Armour"], "Apparel", "D"],
  ["daymond-john", "Daymond John", "DAYMOND", "Co-founder of FUBU", ["FUBU"], "Apparel", "D"],
  ["john-mackey", "John Mackey", "MACKEY", "Co-founder of Whole Foods Market", ["SaferWay", "Whole Foods Market"], "Grocery", "D"],
  ["tobias-lutke", "Tobias Lütke", "LÜTKE", "Co-founder of Shopify", ["Snowdevil", "Shopify"], "E-commerce software", "D"],
  ["tony-hsieh", "Tony Hsieh", "HSIEH", "Co-founder of LinkExchange; investor in and later CEO of Zappos (not its original founder)", ["LinkExchange", "Venture Frogs", "Zappos"], "E-commerce", "D"],
  ["mark-cuban", "Mark Cuban", "CUBAN", "Co-founder of MicroSolutions and Broadcast.com; investor", ["MicroSolutions", "Broadcast.com", "Dallas Mavericks"], "Technology & investing", "D"],
  // GROUP E — Other business journeys
  ["lee-iacocca", "Lee Iacocca", "IACOCCA", "Executive — president of Ford, later chairman and CEO of Chrysler (not a founder)", ["Ford", "Chrysler"], "Automotive", "E"],
  ["frederick-smith", "Frederick W. Smith", "SMITH", "Founder of FedEx", ["Federal Express"], "Logistics", "E"],
  ["vera-wang", "Vera Wang", "WANG", "Founder of the Vera Wang fashion house", ["Vera Wang"], "Fashion", "E"],
  ["ralph-lauren", "Ralph Lauren", "LAUREN", "Founder of Ralph Lauren Corporation", ["Polo", "Ralph Lauren Corporation"], "Fashion", "E"],
  ["arianna-huffington", "Arianna Huffington", "HUFFINGTON", "Co-founder of The Huffington Post; founder of Thrive Global", ["The Huffington Post", "Thrive Global"], "Media", "E"],
  ["john-paul-dejoria", "John Paul DeJoria", "DEJORIA", "Co-founder of John Paul Mitchell Systems and Patrón Spirits", ["John Paul Mitchell Systems", "Patrón"], "Consumer goods", "E"],
  ["mary-kay-ash", "Mary Kay Ash", "MARY KAY", "Founder of Mary Kay Cosmetics", ["Mary Kay"], "Beauty", "E"],
  ["ben-and-jerry", "Ben Cohen & Jerry Greenfield", "BEN & JERRY", "Co-founders of Ben & Jerry's (one shared case study, two people)", ["Ben & Jerry's"], "Food", "E"],
  ["richard-branson", "Richard Branson", "BRANSON", "Founder of Virgin Group", ["Student magazine", "Virgin Records", "Virgin Group"], "Conglomerate", "E"],
  ["pierre-omidyar", "Pierre Omidyar", "OMIDYAR", "Founder of eBay", ["eBay", "Omidyar Network"], "E-commerce", "E"],
];

export const initialsOf = (name: string) =>
  name
    .replace(/[^A-Za-zÀ-ÿ&\s.]/g, "")
    .split(/\s+/)
    .filter((w) => w && w !== "&" && !/^[A-Z]\.$/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const libraryStubs: Founder[] = stubs.map(([slug, name, wallName, role, companies, industry, group]) => ({
  slug,
  name,
  wallName,
  initials: slug === "ben-and-jerry" ? "B&J" : initialsOf(name),
  role,
  companies,
  industry,
  group,
  status: "in-research",
  descriptor: "Case study in research.",
  portrait: { alt: `Initials of ${name}` },
  failureTypes: [],
  lessonTags: [],
}));
