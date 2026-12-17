// Trustees and Authorities, shown on /leadership.
// Content and portraits from guptvrindavandham.org/leadership (the movement's own site), the same source as the Governing Council pages.
// The three trustees' portraits are the ones already on our R2 for the Governing Council (lib/governance.ts); the authorities' two photos are in /public/leadership.
import { councilMember } from "@/lib/governance";

const portrait = (slug: string) => councilMember(slug)?.cutout ?? "";


export type Leader = {
  slug: string;
  name: string;
  role: string;
  image: string;
  /** "cutout" photos have a transparent background and stand on the ink disc; "photo" ones carry their own dark-blue backdrop. */
  kind: "cutout" | "photo";
  /** object-position and zoom to frame the face inside the portrait panel */
  pos?: string;
  zoom?: number;
  intro: string;
  about: string;
  /** only when the source gives one: nothing is invented */
  quote?: string;
  expertise: string[];
  facts: { label: string; value: string }[];
};

export const TRUSTEES: Leader[] = [
  {
    slug: "sri-madhu-pandit-dasa",
    name: "Sri Madhu Pandit Dasa",
    role: "Chairman of GBC & Akshaya Patra Foundation",
    image: portrait("sri-madhu-pandit-dasa"),
    kind: "cutout",
    intro:
      "Chairman of the Global Hare Krishna Movement and Trustee of the Akshaya Patra Foundation, guiding the world's largest NGO school meal program, and the visionary force behind the iconic Vrindavan Chandrodaya Mandir.",
    about:
      "Inspired by the teachings and vision of ISKCON's founder-acharya, His Divine Grace A.C. Bhaktivedanta Swami Prabhupada, Sri Madhu Pandit Dasa joined the Hare Krishna Movement in 1981 while pursuing his M.Tech in Civil Engineering at IIT Bombay. Over four decades, he carried that vision forward and established the world's largest NGO school meal program by founding The Akshaya Patra Foundation.",
    quote: "No child in India shall be deprived of education because of hunger.",
    expertise: ["Institution Building", "Akshaya Patra Operations", "Temple Architecture & Planning", "Spiritual Leadership", "Public-Private Partnerships", "Heritage Preservation", "Global Movement Expansion", "CSR Strategy"],
    facts: [
      { label: "Role", value: "Chairman, GBC & President, ISKCON Bangalore" },
      { label: "Education", value: "M.Tech, Civil Engineering, IIT Bombay" },
      { label: "Centers", value: "ISKCON Bangalore & Vrindavan" },
      { label: "Honour", value: "Padma Shri Awardee" },
      { label: "Joined", value: "1981" },
      { label: "Base", value: "Bengaluru, Karnataka" },
    ],
  },
  {
    slug: "sri-chanchalapathi-dasa",
    name: "Sri Chanchalapathi Dasa",
    role: "GBC & President, Vrindavan Chandrodaya Mandir",
    image: portrait("sri-chanchalapathi-dasa"),
    kind: "cutout",
    intro:
      "Vice Chairman and Co-Mentor of the Global Hare Krishna Movement and Co-Founder of The Akshaya Patra Foundation, the world's largest NGO-run school meal program.",
    about:
      "Born in 1963 in Bengaluru, Sri Chanchalapathi Dasa was introduced to the teachings of Srila Prabhupada as an undergraduate at PSG College of Technology, Coimbatore. He went on to pursue a Master's in Electrical Communication Engineering at the Indian Institute of Science, Bengaluru, before dedicating his life fully to the Hare Krishna Movement in 1984.",
    quote: "True devotion is expressed not just in worship, but in service to every living being.",
    expertise: ["Akshaya Patra Strategy & Growth", "Vaishnava Scholarship", "Cultural Media & Storytelling", "Heritage & Cultural Infrastructure", "Public Speaking & Writing", "Institutional Governance"],
    facts: [
      { label: "Role", value: "Vice Chairman, GBC & Senior VP, ISKCON Bangalore" },
      { label: "Education", value: "M.E., Electrical Communication Engineering, IISc Bengaluru" },
      { label: "Centers", value: "ISKCON Bangalore & Vrindavan" },
      { label: "Notable work", value: "Creative Direction, “Little Krishna” (Nickelodeon India)" },
      { label: "Joined", value: "1984" },
      { label: "Base", value: "Bengaluru, Karnataka" },
    ],
  },
  {
    slug: "sri-satya-gaura-chandra-swami",
    name: "His Holiness Satya Gaura Chandra Swami",
    role: "Zonal Secretary, GBC & President, HKM Hyderabad",
    image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/satya-gaura-chandra-swami-full.webp",
    kind: "cutout",
    intro:
      "Zonal Secretary of the Governing Body Commission and President of the Hare Krishna Movement, Hyderabad, and a Trustee of The Akshaya Patra Foundation, heading its operations in Telangana and Andhra Pradesh.",
    about:
      "Born in Rajahmundry, Andhra Pradesh, His Holiness Satya Gaura Chandra Swami is a Gold Medalist in B.Tech (Mechanical Engineering) from Jawaharlal Nehru Technological University, Kakinada. After completing his M.Tech at IIT Madras, he worked at Novell, a multinational IT firm, before joining ISKCON Bangalore in 1997. He has served in roles ranging from temple administration to the training and development of full-time missionaries, and initiated the Hare Krishna Charitable Trust, which feeds underprivileged communities. He has set up Akshaya Patra kitchens in Kandi, Narasingi, Visakhapatnam, Vijayawada and other locations, enabling the Foundation to serve hygienic, nutritious mid-day meals to lakhs of children.",
    expertise: ["Gold Medal in B.Tech Engineering", "Akshaya Patra Operations", "Leadership of HKM Hyderabad", "Trustee of Akshaya Patra Foundation", "Zonal Secretary of HKM", "Social Welfare"],
    facts: [
      { label: "Role", value: "Zonal Secretary, GBC & President, HKM Hyderabad" },
      { label: "Education", value: "B.Tech, Mechanical Engineering, JNTU Kakinada; M.Tech, IIT Madras" },
      { label: "Centers", value: "HKM Hyderabad" },
      { label: "Notable work", value: "Akshaya Patra kitchens in Kandi, Narasingi, Visakhapatnam & Vijayawada" },
      { label: "Joined", value: "1997" },
      { label: "Base", value: "Hyderabad, Telangana" },
    ],
  },
  {
    slug: "sri-suvyakta-narasimha-dasa",
    name: "Sri Suvyakta Narasimha Dasa",
    role: "President, HKM Chennai and Akshaya Patra, Tamil Nadu",
    image: portrait("sri-suvyakta-narasimha-dasa"),
    kind: "cutout",
    intro:
      "Temple President of the Hare Krishna Movement in Chennai, overseeing Akshaya Patra operations in Tamil Nadu with a vision of setting up centralized kitchens across India.",
    about:
      "Born in Muvattupuzha town, Ernakulam district, Kerala, in 1973, Sri Suvyakta Narasimha Dasa graduated in Mechanical Engineering from MSRIT, Bengaluru, and later earned his Master's degree in Engineering from UVCE. In August 1999, he left his professional career behind and dedicated his life to Krishna consciousness and following Srila Prabhupada's mission by joining ISKCON Bangalore.",
    quote: "For one who has taken shelter under the lotus feet of the Lord, everything becomes easier.",
    expertise: ["Kitchen Systems Engineering", "Large-Scale Infrastructure", "Temple Construction", "Akshaya Patra Operations", "Vaishnava Philosophy", "Community Leadership"],
    facts: [
      { label: "Role", value: "Temple President, HKM Chennai" },
      { label: "Education", value: "B.Tech, Mechanical Engineering, MSRIT Bengaluru" },
      { label: "Centers", value: "Chennai & Vrindavan" },
      { label: "Prior career", value: "Mechanical Engineer" },
      { label: "Joined", value: "1999" },
      { label: "Base", value: "Chennai, Tamil Nadu" },
    ],
  },
];

/** A temple team member. `role` is the post; `area` the department it is held for. */
export type TeamMember = { name: string; role: string; area?: string; image?: string; pos?: string; zoom?: number };

/** The temple's management team, in the order the temple lists them. Photos are added later (member.image); initials show until then. */
export const TEAM: TeamMember[] = [
  { name: "Yaduraja Dasa", role: "Vice President" },
  { name: "Vaikunteswara Dasa", role: "General Manager" },
  { name: "Ambarisha Dasa", role: "Vice President" },
  { name: "Shruti Sagara Dasa", role: "General Manager" },
  { name: "Shyama Madhava Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/shyama-madhava-dasa.webp", pos: "50% 22%", zoom: 1.3 },
  { name: "Kesava Kripa Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/kesava-kripa-dasa.webp", pos: "50% 10%", zoom: 1.3 },
  { name: "Gopeswara Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation" },
  { name: "Ranaveera Rama Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation" },
  { name: "Adhokshaja Dasa", role: "Coordinator", area: "Institutional Affairs & Operations", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/adhokshaja-dasa.webp", pos: "50% 4%", zoom: 1.15 },
  { name: "Gadadhara Dasa", role: "Coordinator", area: "Deity Worship & Services", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/gadadhara-dasa.webp", pos: "50% 22%", zoom: 1.3 },
  { name: "Ishana Krishna Dasa", role: "Associate", area: "Resource Mobilisation", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/meghanadha-vishu-dasa.webp", pos: "50% 0%", zoom: 1.0 },
  { name: "Navaneeta Krishna Dasa", role: "Coordinator", area: "Facilities" },
  { name: "Shadgoswami Dasa", role: "In-charge", area: "Community Kitchen" },
  { name: "Natha Hare Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation" },
  { name: "Ramaapati Dasa", role: "Coordinator", area: "Digital Media & Communications" },
  { name: "Sarvajitha Rama Dasa", role: "Coordinator", area: "Spiritual Literature Outreach" },
  { name: "Bhaktidayaka Chaitanya Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/bhaktidayaka-chaitanya-dasa.webp", pos: "50% 10%", zoom: 1.3 },
  { name: "Gopijana Vallabha Dasa", role: "Associate", area: "Youth Empowerment & Values and Resource Mobilisation" },
  { name: "Mukunda Gauranga Dasa", role: "Coordinator", area: "Digital Marketing & Engagement", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/mukunda-gauranga-dasa.webp", pos: "50% 22%", zoom: 1.3 },
  { name: "Meghanadha Vishu Dasa", role: "Associate", area: "Resource Mobilisation" },
  { name: "Dayasagara Krishna Dasa", role: "Associate", area: "Resource Mobilisation", image: "https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/leadership/dayasagara-krishna-dasa.webp", pos: "50% 22%", zoom: 1.3 },
];

export const LEADERSHIP_INTRO =
  "Behind every divine mission are dedicated souls who serve with humility, wisdom, and unwavering commitment. The leadership of Hare Krishna Vaikuntham is guided by the teachings and vision of His Divine Grace A.C. Bhaktivedanta Swami Srila Prabhupada, continuing the mission of sharing Krishna consciousness and creating a peaceful environment where the timeless wisdom of devotion can be experienced and embraced.";
