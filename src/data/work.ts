/**
 * Software built by Toko, shown on /work in this order, each with a short case
 * study at /work/<slug>.
 *
 * To add one: add an entry here, then put two screenshots of its home page in
 * public/images/work and run `npm run images`:
 *   <slug>.jpg        computer, 1440x900 at double sharpness (2880x1800)
 *   <slug>-phone.jpg  phone, 390x844 at triple sharpness (1170x2532)
 * The first project gets the big feature at the top, so move an entry to the
 * top of the list to make it the star. The next three show below it; the rest go behind a "Show more" button
 * that appears by itself.
 */
export type WorkProject = {
  slug: string;
  name: string;
  /** The small label on the card. */
  category: string;
  /** One line on what it does. */
  summary: string;
  url: string;
  /** The case study. Say only what the product really does. */
  problem: string;
  solution: string;
  features: Array<{ title: string; text: string }>;
};

export const projects: WorkProject[] = [
  {
    slug: 'mutara',
    name: 'Mutara',
    category: 'Group savings',
    summary: 'Group savings for Ajo, Adashe and Esusu, with a record every member can see.',
    url: 'https://mutara.ng',
    problem:
      'Savings groups usually run on one person’s notebook, a busy WhatsApp group and bank transfers with no note of what they were for. Nobody else can check the record, and payment screenshots get buried.',
    solution:
      'Mutara gives the whole group one shared record. Members pay the collector as usual and mark it paid with proof, the collector confirms, and everyone sees who has paid and whose turn is next.',
    features: [
      { title: 'A record nobody can quietly change', text: 'Mistakes are fixed with a reversal and a reason, shown next to the original entry.' },
      { title: 'Join from one link', text: 'The organiser shares a link on WhatsApp and members sign up with their phone number.' },
      { title: 'Four ways to save', text: 'Rotating Ajo, saving to a date, paying what you can, or saving alone.' },
      { title: 'Money stays where it is', text: 'Members pay the collector’s own bank account. Mutara keeps the record.' },
    ],
  },
  {
    slug: 'riba',
    name: 'RIBA',
    category: 'Online shopping',
    summary: 'Order food, fashion and local finds from shops in Yola, without signing up.',
    url: 'https://riba.africa',
    problem:
      'Yola and Jimeta are full of good kitchens, tailors and craft makers, but there was no single place to see what they sell and order from them.',
    solution:
      'RIBA puts those shops in one place. Customers pick what they want and order without making an account, and each shop manages its orders from its own dashboard.',
    features: [
      { title: 'No account needed', text: 'Choose a category, tap to add, and order.' },
      { title: 'Pay the shop directly', text: 'By bank transfer, or when the order arrives.' },
      { title: 'Updates by SMS', text: 'Customers hear about their order by text message.' },
      { title: 'Every shop is checked', text: 'Shop owners apply for free, and each shop is reviewed before it goes live.' },
    ],
  },
  {
    slug: 'eech',
    name: 'EECH',
    category: 'Business network',
    summary: 'A free hub where Nigerian entrepreneurs find buyers, lenders, mentors and events.',
    url: 'https://eech.ng',
    problem:
      'An entrepreneur who needs a buyer, a loan, a mentor or a truck has to know the right person. The people who could help are often close by, with no easy way to find each other.',
    solution:
      'The Entrepreneurship Ecosystem Central Hub is one free meeting point covering all 36 states and the FCT. Members post what they need or can offer, and the Hub suggests who could help, nearest first.',
    features: [
      { title: 'Introductions, not cold calls', text: 'Contact details are shared only when both people say yes.' },
      { title: 'A live map of Nigeria', text: 'Tap a state to see what is happening there.' },
      { title: 'Opportunities in one place', text: 'Grants, loans, trainings and events are open for anyone to read.' },
      { title: 'Give first', text: 'Every member offers one thing for free when they join.' },
    ],
  },
  {
    slug: 'flockinsight',
    name: 'FlockInsight',
    category: 'Church management',
    summary: 'Attendance, members, giving and finances for churches, all in one login.',
    url: 'https://flockinsight.com',
    problem:
      'Many churches keep attendance in a notebook, members in WhatsApp groups and money in a spreadsheet. First time visitors are forgotten, and counting giving by hand takes hours.',
    solution:
      'FlockInsight brings it together in one login: people, giving, finances, events and messages. It was made for congregations using mobile data rather than office broadband.',
    features: [
      { title: 'Attendance in under a minute', text: 'Enter the numbers on a phone while standing at the back.' },
      { title: 'Visitors are followed up', text: 'Each first timer is assigned to a real person until they join or say no.' },
      { title: 'Giving and full accounts', text: 'Tithes, offerings, pledges, income and expenses in one place.' },
      { title: 'Eight languages', text: 'Including English, Hausa, Igbo, Yoruba and Pidgin.' },
    ],
  },
];

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);

/** "mutara.ng" from "https://mutara.ng". */
export const domain = (url: string) => new URL(url).hostname.replace(/^www\./, '');
