// Content for the /4rem case study page (app/4rem/page.tsx).
// Edit copy, links and images here. The page and gallery render from this file.

// ---------------------------------------------------------------------------
// Rich text
// ---------------------------------------------------------------------------
// A paragraph or bullet is an array of segments. A plain string is text;
// an object is a link (opens in a new tab). Mind the spaces at the edges of
// strings next to links.
//
//   ['Launched on ', { text: 'Product Hunt', href: 'https://...' }, '.']

export type LinkSegment = { text: string; href: string }
export type RichText = Array<string | LinkSegment>

// A section is a heading followed by blocks: paragraphs ('p') or bullet lists ('ul').
export type Block =
  | { type: 'p'; content: RichText }
  | { type: 'ul'; items: RichText[] }

export type Section = { title: string; blocks: Block[] }

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------
// Files live in public/4rem/. Phone screens are 786×1704; photos pass their own size.
// To add an image: drop the file in public/4rem/, add an entry below, then
// reference its key in `bento` and/or `mobileStrip`.

export type GalleryImage = {
  src: string
  alt: string
  width: number
  height: number
}

const phone = (file: string, alt: string): GalleryImage => ({
  src: `/4rem/${file}`,
  alt,
  width: 786,
  height: 1704,
})

const photo = (file: string, alt: string, width: number, height: number): GalleryImage => ({
  src: `/4rem/${file}`,
  alt,
  width,
  height,
})

// Every image the page can show, in the order the enlarged view swipes through
// them. Reference keys in `bento` and `mobileStrip`.
export const images = {
  'box-open': photo(
    'box-open.jpg',
    "Open 4rem shipping box with the round white 4rem lock nestled in kraft paper, and 'You're 4 steps away from a phone-free bedroom' printed inside the lid",
    1500,
    1125
  ),
  'box-closed': photo(
    'box-closed.jpg',
    "Closed kraft 4rem box reading 'Your phone-free bedroom awaits', sitting on a USPS shipping label",
    1500,
    2000
  ),
  welcome: phone(
    'welcome.png',
    "4rem welcome screen reading 'Get your best sleep without distractions from your phone' with Setup and Order buttons"
  ),
  connect: phone(
    'connect.png',
    "4rem setup screen asking you to place your iPhone next to the 4rem Lock and tap to connect"
  ),
  'select-apps': phone(
    'select-apps.png',
    '4rem setup screen for choosing which apps and categories to block during your sleep routine'
  ),
  'first-routine': phone(
    'first-routine.png',
    "4rem setup screen 'Create your first routine' with a Sleep routine, days of the week, and start and end times"
  ),
  'home-unlocked': phone(
    'home-unlocked.png',
    "4rem Today screen, unlocked, with 'Press and hold to lock' and a countdown to the sleep routine"
  ),
  'home-locked': phone(
    'home-locked.png',
    "4rem Today screen, locked, with 'Tap to unlock', the active routine, and Resisted and Gave In counts"
  ),
  lockscreen: phone(
    'lockscreen.png',
    "iPhone lock screen with a 4rem notification: 'Sleep starts in 5 minutes'"
  ),
  locked: phone(
    'locked.png',
    "4rem screen saying 'Instagram is locked' and that you'll have to tap your 4rem Lock to unlock, with a Resist button"
  ),
  'give-in': phone(
    'give-in.png',
    "4rem screen asking 'Do you really want to keep scrolling?' with Resist and Give In buttons"
  ),
  'new-routine': phone(
    'new-routine.png',
    '4rem New Routine screen with routine type, days of the week, start and end times, and a reminder toggle'
  ),
  growth: phone(
    'growth.png',
    '4rem Growth screen with a calendar heatmap of locked days and all-time totals'
  ),
} satisfies Record<string, GalleryImage>

export type ImageKey = keyof typeof images

// Desktop bento layout (sm and up). Swap keys to rearrange.
//
//   ┌───────────────────────┬───────────┐
//   │ feature (landscape)   │ tallRight │
//   ├───────────┬───────────┤ (phone)   │
//   │ pair[0]   │ pair[1]   ├───────────┤
//   │ (phone)   │ (phone)   │ bottomRight (photo, cropped to fill)
//   ├───────────┼───────────┼───────────┤
//   │ row[0]    │ row[1]    │ row[2]    │  (phones)
//   └───────────┴───────────┴───────────┘
export const bento: {
  feature: ImageKey
  pair: [ImageKey, ImageKey]
  tallRight: ImageKey
  bottomRight: ImageKey
  row: [ImageKey, ImageKey, ImageKey]
} = {
  feature: 'box-open',
  pair: ['locked', 'give-in'],
  tallRight: 'home-locked',
  bottomRight: 'box-closed',
  row: ['lockscreen', 'new-routine', 'growth'],
}

// Mobile layout (below sm): `mobileFeature` full width, a swipe strip, then `mobileFooter`.
export const mobileFeature: ImageKey = 'box-open'
export const mobileStrip: ImageKey[] = [
  'welcome',
  'connect',
  'select-apps',
  'first-routine',
  'home-unlocked',
  'home-locked',
  'lockscreen',
  'locked',
  'give-in',
  'new-routine',
  'growth',
]
// Full width below the strip.
export const mobileFooter: ImageKey = 'box-closed'

// ---------------------------------------------------------------------------
// Copy
// ---------------------------------------------------------------------------

export const title = '4rem'

// The intro under the title. Each entry is a paragraph.
export const meta: RichText[] = [
  [
    '4rem was a physical lock for your iPhone. A colleague had a new child and wanted to use his phone less around him while falling asleep in bed. I had the same problem scrolling in bed every night and first thing every morning.',
  ],
  [
    'I designed it and built it with one engineer in 2024. It was an iOS app and a 3D-printed lock with an NFC tag inside for authentication. We sold about 100 locks, got 5,000 installs, launched on ',
    { text: 'Product Hunt', href: 'https://www.producthunt.com/products/4rem' },
    ', and an Australian footballer talked about it on his ',
    { text: 'podcast', href: 'https://www.youtube.com/watch?v=Z1UENsihkSk&t=4697s' },
    ' without us asking.',
  ],
]

const p = (...content: RichText): Block => ({ type: 'p', content })

export const sections: Section[] = [
  {
    title: 'Problem',
    blocks: [
      p(
        "My phone was the last thing I looked at before bed and the first thing I grabbed in the morning. Most people I talked to in my peer group said they had the same problem. Apple's Screen Time limits and blocker apps don't work because you can turn them off with one tap. I wanted an off switch that could be in another room."
      ),
    ],
  },
  {
    title: 'Design + build',
    blocks: [
      p(
        'The app locks your apps on a schedule. You sync the lock, pick the apps that lock, and set your times. To unlock, you need to physically tap your phone on it.'
      ),
      p(
        "I looked at Bluetooth and Ultra Wideband for the lock, but went with NFC because it's inexpensive, has low latency, and doesn't need a battery. We printed the locks ourselves, I designed the packaging, and we sold them on Shopify for $50."
      ),
    ],
  },
  {
    title: 'Why we shut it down',
    blocks: [
      p(
        'The product itself worked. People who used it for a week cut about an hour a day off their screen time. But few installs turned into lock purchases, and almost nobody wanted to pay a subscription to lock their own phone.'
      ),
      p(
        "Before sunsetting I tried positioning it two different ways: for parents who wanted to create better screen time habits for their kids, and for K-12 schools to lock students' phones. The first had the same problems with user acquisition and lack of recurring revenue. Schools had concerns about managing students' personal devices, and at the time it looked like states might just ban phones instead. Since then ",
        {
          text: '43 states and DC',
          href: 'https://www.ncsl.org/education/enacted-state-legislation-cellphone-use-in-schools',
        },
        ' have some form of phone ban.'
      ),
    ],
  },
  {
    title: 'What I learned',
    blocks: [
      p(
        "The idea was moving in the direction of user behavior, but didn't have a viable way to acquire a lot of users efficiently. Brick launched around the same time with a position focused on tech people, not parents. They were able to figure out a model that works."
      ),
      p(
        "The app was built for two platforms before one was validated. We chose Expo and React Native expecting to support Android devices, but the lock needed low-level access to Apple's Screen Time APIs, so we ended up writing a lot of native iOS code anyway. Instead, I would have picked one platform and shipped faster."
      ),
    ],
  },
]
