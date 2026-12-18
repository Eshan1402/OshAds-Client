/**
 * Published posts. The Blog lists only the news categories (blogCategories): world news, technology, gaming and
 * trending stories, nothing about apps. The older app guides keep their own pages and links but aren't on the Blog. Agents draft in content/drafts/; a person reviews and adds them here.
 * `body` uses `## ` headings, `- ` lists, blank lines between paragraphs, and `[text](/link)` links.
 */
export type PostCategory = 'world' | 'tech' | 'gaming' | 'trending' | 'safety' | 'money' | 'guides' | 'games'

export const postCategories: Array<{ slug: PostCategory; name: string }> = [
  { slug: 'world', name: 'World' },
  { slug: 'tech', name: 'Technology' },
  { slug: 'gaming', name: 'Gaming' },
  { slug: 'trending', name: 'Trending' },
  { slug: 'safety', name: 'App safety' },
  { slug: 'money', name: 'Loans & money' },
  { slug: 'guides', name: 'App guides' },
  { slug: 'games', name: 'Game tips' },
]

export interface Post {
  slug: string
  title: string
  excerpt: string
  category: PostCategory
  date: string
  body: string
}

/** The categories shown on the Blog, in filter order. */
export const blogCategories: PostCategory[] = ['world', 'tech', 'gaming', 'trending']

/** What the Blog lists: posts in the news categories. */
export const isBlogPost = (p: Post) => blogCategories.includes(p.category)

/** Reading time at about 200 words a minute. */
export const readMinutes = (p: Post) => Math.max(1, Math.round(p.body.split(/\s+/).length / 200))

/** A post written in the dashboard. Drafts stay private; published ones are listed with the posts below. */
export interface BlogPost extends Post {
  id: string
  status: 'draft' | 'published'
  author: string
  updatedAt: string
}

export const POST_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** What's wrong with a dashboard post, field by field (empty when it can be saved). Used by the editor and the server. */
export function postProblems(p: Partial<BlogPost>, others: Array<Pick<BlogPost, 'slug'> & { id?: string }> = []) {
  const e: Partial<Record<keyof BlogPost, string>> = {}
  const len = (v: unknown) => (typeof v === 'string' ? v.trim().length : 0)
  if (len(p.title) < 5 || len(p.title) > 140) e.title = 'Write a title of 5 to 140 characters.'
  if (typeof p.slug !== 'string' || !POST_SLUG.test(p.slug) || p.slug.length > 80) e.slug = 'Use lowercase letters, numbers and dashes, up to 80 characters.'
  else if (posts.some((x) => x.slug === p.slug) || others.some((x) => x.slug === p.slug && x.id !== p.id)) e.slug = 'Another post already uses this web address.'
  if (len(p.excerpt) < 20 || len(p.excerpt) > 300) e.excerpt = 'Write a summary of 20 to 300 characters.'
  if (len(p.body) < 100 || len(p.body) > 100_000) e.body = 'The article needs at least 100 characters.'
  if (!postCategories.some((c) => c.slug === p.category)) e.category = 'Pick a category.'
  if (typeof p.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.date) || Number.isNaN(Date.parse(p.date))) e.date = 'Pick a date.'
  if (p.status !== 'draft' && p.status !== 'published') e.status = 'Choose draft or published.'
  return e
}

/** Every post visitors can read: the ones below plus published dashboard posts, newest first. */
export function withCustomPosts(custom: BlogPost[]): Post[] {
  const mine = custom
    .filter((p) => p.status === 'published' && !posts.some((x) => x.slug === p.slug))
    .map(({ slug, title, excerpt, category, date, body }) => ({ slug, title, excerpt, category, date, body }))
  return [...mine, ...posts].sort((a, b) => b.date.localeCompare(a.date))
}

export const posts: Post[] = [
  {
    slug: 'avengers-doomsday-release-date-cast-runtime-india',
    title: 'Avengers: Doomsday: release date, cast, runtime and how to watch it in India',
    excerpt: 'Avengers: Doomsday is in cinemas now. Release date in India and the US, the cast, the runtime, and which screen format to book.',
    category: 'trending',
    date: '2026-12-18',
    body: `Avengers: Doomsday, the first Avengers film since Endgame in 2019, is finally in cinemas. It had its world premiere at the Intuit Dome in Los Angeles on December 14, 2026, and opened in the United States on December 18. Here is what you need to know before you book.

## When did Avengers: Doomsday release?

- **United States:** December 18, 2026.
- **India:** ticketing listings put the Indian release on December 17, 2026, a day before the US, in English, Hindi, Tamil and Telugu.
- **Other countries:** the UK and many other international markets opened earlier in the week.

The film was first planned for May 2026 before Marvel moved it to this December slot.

## Who is in the cast?

Anthony and Joe Russo, who made Infinity War and Endgame, are back as directors. The biggest headline is Robert Downey Jr., who returns to Marvel not as Iron Man but as the villain, Victor von Doom, also called Doctor Doom.

Other confirmed cast members include:

- Chris Evans as Steve Rogers, Chris Hemsworth as Thor and Paul Rudd as Ant-Man.
- Anthony Mackie as Sam Wilson, the new Captain America, and Florence Pugh as Yelena Belova.
- The Fantastic Four: Pedro Pascal, Vanessa Kirby, Joseph Quinn and Ebon Moss-Bachrach.
- X-Men veterans including Ian McKellen, Patrick Stewart, James Marsden, Alan Cumming, Rebecca Romijn, Kelsey Grammer and Channing Tatum.
- Tom Hiddleston as Loki, Sebastian Stan, Simu Liu, Letitia Wright and many more.

## What is the story about?

Without spoilers: Doom triggers the collapse of the multiverse, and members of the Avengers, the Fantastic Four and the X-Men team up to try to save their worlds. It is the 39th Marvel Cinematic Universe film and sets up the end of the Multiverse Saga.

## How long is Avengers: Doomsday?

About two and a half hours. Listings give a runtime of around 150 minutes, including the credits.

## Is it in IMAX in India?

This is the most confusing part of booking. Dune: Part Three secured IMAX screens for the same weekend, so reports say Doomsday is not playing in IMAX at launch in the US, and Indian listings have shown the same. Look instead for Disney's premium "Infinity Vision" screens, 4DX, ScreenX or Dolby formats, and check the format on BookMyShow or District before you pay. [Infinity Vision matters for the ending](/blog/avengers-doomsday-post-credits-scene-infinity-vision).

## What comes next?

The story continues in Avengers: Secret Wars, set for December 17, 2027.

## Frequently asked questions

When is Avengers: Doomsday releasing in India? Indian ticketing listings show December 17, 2026, a day before the US release on December 18.

Who plays Doctor Doom in Avengers: Doomsday? Robert Downey Jr., who previously played Tony Stark, plays Victor von Doom.

How long is Avengers: Doomsday? About two and a half hours, roughly 150 minutes.

Is Avengers: Doomsday on OTT? Not yet. No streaming date has been announced. See [when it is likely to stream](/blog/avengers-doomsday-ott-release-date).

Sources: Marvel's official film page, Disney+ and Wikipedia's film entry, with release and format details as reported by Rotten Tomatoes, Space.com and Polygon.`,
  },
  {
    slug: 'avengers-doomsday-post-credits-scene-infinity-vision',
    title: 'Does Avengers: Doomsday have a post-credits scene? Why your screen format matters',
    excerpt: 'Should you stay after the Avengers: Doomsday credits? Why the final scene reportedly plays only in Infinity Vision. No spoilers.',
    category: 'trending',
    date: '2026-12-18',
    body: `It is the first thing every Marvel fan asks: do I stay after the credits? For Avengers: Doomsday the answer has an unusual twist, and it depends on which screen you book. This article has no spoilers about what the scenes show.

## Is there a post-credits scene?

Yes, but reportedly not the same one everywhere. According to multiple reports from opening week, standard screenings include an extra scene during the credits, while the final scene after the credits plays only in Disney's premium Infinity Vision screenings.

Marvel has not officially confirmed how many scenes there are, how long they run or what they show, so treat early counts online with care.

## What is Infinity Vision?

Infinity Vision is a premium-format label Disney announced in 2026 for large, high-quality screens certified to show its biggest films. It is not the same as IMAX. Because Dune: Part Three took IMAX screens for the same weekend, Infinity Vision is the premium option most cinemas are offering for Doomsday at launch.

## Should you stay until the end?

Yes. Even in a standard screening, stay through the credits for the scene that plays partway through. If seeing the very last scene matters to you, book a screening marked Infinity Vision and check the format on BookMyShow or District before you pay.

## Frequently asked questions

How many post-credits scenes are in Avengers: Doomsday? Marvel has not confirmed a number. Reports say standard screenings have one scene during the credits, and the final scene is only in Infinity Vision screenings.

Is the Avengers: Doomsday post-credits scene only in Infinity Vision? Reports say the final scene after the credits plays only in Infinity Vision screenings. Marvel has not officially detailed this.

Is Avengers: Doomsday in IMAX? Not at launch. Dune: Part Three secured the IMAX screens for the same weekend, according to Polygon.

Related: [release date, cast and runtime](/blog/avengers-doomsday-release-date-cast-runtime-india), and [what critics said](/blog/avengers-doomsday-reviews).

Sources: opening-week reports collected by TechRadar and other outlets, Polygon on IMAX screens, and Disney's Infinity Vision announcement.`,
  },
  {
    slug: 'avengers-doomsday-reviews',
    title: 'Avengers: Doomsday reviews: why critics are split, and what they praise',
    excerpt: 'Avengers: Doomsday has the most mixed reviews of any Avengers film. What critics liked, what they did not, and the box office so far.',
    category: 'trending',
    date: '2026-12-18',
    body: `Avengers: Doomsday arrived with sky-high expectations, and the first reviews have been far more divided than for any earlier Avengers film. Here is a spoiler-free summary of what critics said.

## What critics liked

The clearest point of agreement is Robert Downey Jr. Critics have widely praised his turn as Doctor Doom, calling it the strongest part of the film. Many also enjoyed seeing the Avengers, the Fantastic Four and veteran X-Men actors share the screen.

## What critics did not like

The most common complaints are that the film is overstuffed and messy, with too many characters, and that it leans heavily on fan service and set-ups for the next film. The BBC described reviews as panning the reunion, and CBC summed up the reaction as most critics agreeing the franchise is tired.

## What is its Rotten Tomatoes score?

Its score has been low and moving through opening week. Variety reported on December 16 that it had dropped to 45%, the lowest critics' score of any Marvel Cinematic Universe film. Scores change as more reviews arrive, so check Rotten Tomatoes for the latest figure. Director Joe Russo responded by asking fans to see the film and form their own opinion.

## Has it hurt the box office?

Not so far. Advance ticket sales were among the biggest ever, and reports say the film set a record for the biggest preview night in North America. Before release, Deadline tracked a US opening of more than $300 million. Final opening-weekend figures were not in at the time of writing.

## Frequently asked questions

Is Avengers: Doomsday good? Reviews are mixed. Critics praise Robert Downey Jr. as Doctor Doom but say the film is overstuffed. Audience reactions are more positive than critics' so far.

What is the Avengers: Doomsday Rotten Tomatoes score? Variety reported 45% on December 16, the lowest for any MCU film. The score is still changing as reviews come in.

Related: [release date, cast and runtime](/blog/avengers-doomsday-release-date-cast-runtime-india).

Sources: Variety, BBC, CBC and Entertainment Weekly review coverage, Deadline box office tracking.`,
  },
  {
    slug: 'avengers-doomsday-ott-release-date',
    title: 'Avengers: Doomsday OTT release date: when will it stream on JioHotstar and Disney+?',
    excerpt: 'Avengers: Doomsday is only in cinemas. When it may reach Disney+ and JioHotstar, and why "full movie download" links are a trap.',
    category: 'trending',
    date: '2026-12-18',
    body: `Avengers: Doomsday is only in cinemas for now, and one of the most searched questions this week is when it will stream at home. Here is what is confirmed and what is not.

## Is Avengers: Doomsday on OTT?

Not yet. Disney has not announced a streaming date. The film will come to Disney+, which streams Marvel films worldwide. In India, Disney's films stream on JioHotstar, so that is where it is expected to land, but no date has been confirmed.

## When will it probably stream?

Based on recent Marvel releases, a guess is possible. Recent Marvel Cinematic Universe films have reached Disney+ roughly three to four months after they opened in cinemas. That would point to around March or April 2027 for Doomsday. It may be available to rent or buy digitally before that. Treat any exact date you see online as a guess until Disney announces it.

## Watch out for fake "Doomsday download" links

Big film releases bring a wave of scams. Sites, Telegram channels and apps offering "Avengers Doomsday full movie download", "HD print" or an "OTT APK" are illegal copies at best. At worst they install malware that steals passwords and banking details, or push you to subscription traps. The film is not legally available to stream or download anywhere yet.

Before you install any app that promises free films, run through our [checklist for checking an app is safe](/blog/check-app-safe-before-install). And if you want something to do while you wait, try our [free games, no download needed](/games).

## Frequently asked questions

When will Avengers: Doomsday release on OTT? No date has been announced. Recent Marvel films have reached Disney+ about three to four months after cinemas, which suggests early 2027.

Which OTT platform will stream Avengers: Doomsday in India? It is expected on JioHotstar, which streams Disney's films in India. This has not been officially confirmed.

Is Avengers: Doomsday available to download? No. Any "full movie download" link right now is an illegal copy and may contain malware.

Related: [release date, cast and runtime](/blog/avengers-doomsday-release-date-cast-runtime-india).

Sources: Disney+ and Marvel's official film page, Disney's recent release history for Marvel films.`,
  },
  {
    slug: 'google-ai-training-opt-out-search-history',
    title: 'Google now lets you keep your Search history and still opt out of AI training',
    excerpt: 'A new Google setting separates the two: keep Search, Maps and Shopping history on, but stop it training Google’s AI. What changed and where to find it.',
    category: 'tech',
    date: '2026-12-04',
    body: `Until now, Google gave you an all-or-nothing choice. If you wanted your Search activity kept out of the training of its generative AI models, the only built-in way was to switch off your Search history altogether, losing the personalised results and the easy "what was that thing I looked up" trail that come with it.

That changed this week. Google has added a separate control that lets you keep your history on while opting future activity out of AI training.

## What the new setting covers

According to Google's announcement, as reported by BleepingComputer, TechRepublic and others, the control applies to activity in Google Search, Maps and Shopping. With it switched off, your future activity in those services is not used to train Google's generative AI models, while your history keeps working as before.

Two details worth knowing:

- It covers future activity. It doesn't remove what was already used.
- It names Search, Maps and Shopping. Don't assume it covers every other Google service.

## How to find it

Google says the setting is rolling out worldwide over the coming months, so you may not see it yet. When it reaches your account, it sits in your Google Account under My Activity, on the Search history (Search Services History) page. Reports describe it as an option to allow model training with your Search history: untick it to opt out.

If you want to opt out before the new option appears, the old route still works: pause Search history. You can turn history back on once the separate control arrives.

## Why this matters

Search history is one of the most personal records most people have: health worries, money questions, places, plans. Letting people keep the convenience without handing that history to AI training is a change privacy advocates have asked for since AI features arrived in Search. Work and school accounts may be managed differently: their administrators can switch training off for everyone.

## Frequently asked questions

Does opting out turn off AI features in Search? No. It only stops your future activity being used to train the models. You can still use AI answers.

Is the setting available everywhere? Google says it is rolling out globally over the coming months.

Does it delete my history? No. Your history stays unless you delete it yourself.

Sources: Google's announcement as reported by BleepingComputer, TechRepublic, Tom's Guide and Android Headlines, November 30 to December 1, 2026.`,
  },
  {
    slug: 'anthropic-delays-next-ai-model-training',
    title: 'Anthropic delays training its next AI model by at least six weeks. Here’s why',
    excerpt: 'The Claude maker is holding back its next frontier model to raise its safety and security bar first. What was announced and why it matters for AI.',
    category: 'tech',
    date: '2026-12-04',
    body: `One of the leading AI labs has just told the world it is slowing down. Anthropic, the company behind the Claude models, says it is delaying the start of pretraining for its next frontier AI model by at least six weeks.

## What Anthropic announced

In a post from chief executive Dario Amodei, the company said it had decided to raise its alignment and security requirements before training its next generation of models. Reports in Decrypt, InfoWorld and others say pretraining that had been expected to begin around now is now not expected before January.

The pause isn't open-ended in the other direction either. Amodei said that if the company isn't satisfied with its safety and security progress by January, it will delay again.

According to the same reports, Anthropic is also:

- moving more of its technical staff onto safety and security work;
- adding a rule that a newly trained frontier model can't be used to help build the next one for a set period after it is trained, a brake on AI speeding up its own development.

## Was something wrong?

Coverage says the company described the delay as a precaution, not a reaction to a specific incident. The point is to have stronger protections in place before a more capable model exists, rather than adding them afterwards.

## Why it matters

The big AI labs have been racing to release ever more capable models every few months. A lab choosing to wait, and saying publicly that it will wait longer if it isn't ready, is unusual. Commentators are split: some call it the responsible thing to do, others point out that it costs Anthropic time against competitors and argue that the company wants the same limits applied to its rivals by law. Whether governments take up that idea is the next thing to watch.

## Frequently asked questions

Does this affect Claude today? The delay is about training the next model. Existing Claude models aren't being withdrawn.

When will the next model arrive? Training isn't expected to start before January, and the company says it may wait longer.

Sources: Anthropic's announcement as reported by Decrypt, InfoWorld and other outlets, early December 2026.`,
  },
  {
    slug: 'nvidia-jensen-huang-congress-china-chips',
    title: 'Nvidia’s Jensen Huang faces Congress over AI chips reaching China',
    excerpt: 'Lawmakers questioned Nvidia’s CEO over claims its AI chips were diverted to China. What he said, what senators want, and what Nvidia is changing.',
    category: 'trending',
    date: '2026-12-04',
    body: `The world's most valuable chip company spent this week in the spotlight in Washington. Nvidia chief executive Jensen Huang faced questions from US lawmakers over claims that the company's advanced AI chips have been reaching China despite US export controls.

## What happened

Huang faced closed-door questions from House committees on December 1, followed by public testimony before the Senate Banking Committee. Reporting from NPR member stations and TheWrap, citing Reuters, says Huang maintained that Nvidia had complied with US export laws and had not compromised national security.

## What lawmakers say

Not everyone is convinced. Tom's Hardware reports that a bipartisan group of senators wrote to the Commerce Department asking it to suspend Nvidia's AI chip export licences to China and to intermediaries, arguing that Huang's earlier public claims that there was no evidence of chip diversion were contradicted by available reporting. Separately, reports say the US Justice Department is investigating a company called Megaspeed over possible chip smuggling.

These are allegations and investigations. Nvidia denies breaking the law, and no wrongdoing by Nvidia has been established.

## What Nvidia is changing

Nvidia says it will hire a chief compliance officer to oversee how the company follows export controls and trade laws.

## Why it matters

AI chips have become a question of national security. The US restricts which chips can be sold to China, and smuggling or re-selling through other countries undercuts those rules. What happens next, from tighter licences to new laws, will shape who can build the most powerful AI systems, and could affect the price and supply of AI hardware worldwide.

## Frequently asked questions

Did Nvidia admit to smuggling? No. Huang said the company follows export law. The diversion claims concern chips reaching China through third parties.

Could Nvidia lose its licences to sell to China? Senators have asked for that. It is up to the Commerce Department.

Sources: NPR member stations (WUSF, WUNC), TheWrap citing Reuters, Tom's Hardware, December 1 to 4, 2026.`,
  },
  {
    slug: 'el-nino-2026-peak-what-to-expect',
    title: 'El Niño is peaking now, and could be one of the strongest on record. What to expect',
    excerpt: 'The UN weather agency says this El Niño peaks around December, with effects lasting well into 2027. What El Niño is and how it changes weather worldwide.',
    category: 'world',
    date: '2026-12-04',
    body: `The Pacific Ocean is having an outsized effect on the world's weather this winter. The World Meteorological Organization (WMO), the UN's weather agency, says the current El Niño is reaching its peak around now, and its effects will last well into next year.

## What is El Niño?

El Niño is a natural warming of the surface of the central and eastern tropical Pacific that happens every few years. Because the Pacific is so large, that extra warmth shifts rainfall and wind patterns around the world, bringing floods to some places and drought to others. It also adds heat to the whole planet, which is why El Niño years often set temperature records.

## How strong is this one?

In its October update the WMO said the event could become one of the strongest since at least 1950, forecasting a peak around December with near-certain odds that it continues through December to February. Many news reports call it a "super El Niño", although the WMO itself doesn't use that term. This week the agency said the effects are nearing their peak but will last well into 2027.

## What it usually brings

Every El Niño is different, but these patterns are common:

- Drier conditions and higher wildfire risk in parts of Australia, Indonesia and southern Africa.
- Weaker monsoon rain in parts of South Asia, which can hit farming.
- Heavier rain and flood risk along the west coast of South America and in parts of East Africa.
- Milder winters in parts of northern North America and wetter weather across the southern United States.
- Pressure on food prices where key crops are affected.

## What happens next

El Niño events usually fade during the first half of the following year. Forecasters will be watching whether the Pacific swings the other way into La Niña later in 2027. Local weather services are the best guide to what it means where you live.

## Frequently asked questions

Is El Niño caused by climate change? No, it is a natural cycle. But it happens on top of a warming climate, which is why El Niño years tend to break heat records.

How long will this El Niño last? The WMO expects its effects to continue well into 2027.

Sources: World Meteorological Organization updates (October and December 2026), as reported by Down To Earth, SBS News and Khaleej Times.`,
  },
  {
    slug: 'gta-6-pc-mobile-download-fake',
    title: 'GTA 6 on PC or mobile? Why every download link right now is fake',
    excerpt: 'GTA 6 is out on PS5 and Xbox, but not on PC, Android or iPhone. Why "GTA 6 PC", "APK" and "early access" downloads are malware, and how to stay safe.',
    category: 'gaming',
    date: '2026-12-04',
    body: `Grand Theft Auto VI finally launched on November 19, 2026, after Rockstar delayed it twice: first from autumn 2025 to May 26, 2026, then again to November 19. It is out on PlayStation 5 and Xbox Series X|S. That's it. There is no PC version and no mobile version, and that gap is exactly what scammers are using.

## Is GTA 6 on PC?

Not yet. Rockstar has not announced a PC release date, and there are no official PC pre-orders on Steam, the Epic Games Store or the Rockstar Games Launcher. Reports guess at 2027, but nothing is confirmed. Rockstar's past games came to PC a year or more after the console launch, so a wait is likely.

That means any site offering a "GTA 6 PC download", "repack", "ISO" or "crack" today is not offering the game.

## Is GTA 6 on Android or iPhone?

No. There is no GTA 6 for Android or iOS, and Rockstar hasn't announced one. A "GTA 6 APK", "GTA 6 mobile" app or "GTA 6 Mod APK, 100% real" is fake, whatever the video or the page says.

## What the fake downloads actually do

Security companies including Malwarebytes and McAfee have tracked a wave of GTA 6 scams around the launch. Researchers report that fake PC installers and huge "GTA 6 ISO" files contain password-stealing malware, which grabs saved browser logins, cookies and crypto wallets. Fake APKs have shown adware and harmful behaviour, and fake "early access" or "demo" sites take card or crypto payments and give you nothing, or malware.

## 5 signs a GTA 6 offer is a scam

- It offers the game on PC, Android or iPhone. Those versions don't exist yet.
- It asks you to download an installer, APK or ISO from a site that isn't Steam, Epic, Rockstar, PlayStation Store or Microsoft Store.
- It asks you to complete a survey, install other apps or "verify you're human" before the download.
- It is far cheaper than the official price, or only takes crypto or gift cards.
- It promises free GTA Online money, a "PS5 emulator", or a key generator.

## Already downloaded something?

Disconnect the device from the internet and uninstall the app or delete the file. Then, from a different, clean device, change the passwords for your email, banking, PlayStation, Xbox, Steam and Rockstar accounts, and turn on two-step login. If you paid, call your bank and dispute the payment. In India you can report it on the cybercrime helpline, 1930. Before you install anything, run through our [checklist for checking an app is safe](/blog/check-app-safe-before-install).

## Want something to play right now?

While you wait for a PC version, our [free browser games](/games) need no download at all: Snake, Bubble Shooter, Block Puzzle and more, right in your browser.

## Frequently asked questions

When is GTA 6 coming to PC? Rockstar hasn't said. Treat any date you see as a guess until Rockstar announces it.

Can I play GTA 6 on my phone through cloud gaming? Only through official cloud services linked to a console account, and only where those services offer it. A standalone "GTA 6 mobile" app is not real.

Where can I buy GTA 6 safely? From the PlayStation Store, the Microsoft Store, or a well-known retailer.

Sources: Rockstar Games, Xbox Store listing, Malwarebytes and McAfee security research, November and December 2026.`,
  },
  {
    slug: 'ps5-sold-out-refurbished-gta-6',
    title: 'PS5 sold out after GTA 6: Sony’s refurbished consoles, prices and scams to avoid',
    excerpt: 'New PS5s are hard to find after GTA 6. Sony is taking pre-orders for refurbished consoles. Prices, what you get, and how to avoid fake PS5 sellers.',
    category: 'gaming',
    date: '2026-12-04',
    body: `GTA 6 has done what everyone expected: it has sold a lot of PlayStation 5 consoles. In the weeks since the game launched on November 19, new PS5 and PS5 Pro consoles have shown as unavailable on Sony's own US store, and retail stock in the US and UK is thin heading into Christmas.

## Sony's answer: refurbished PS5 pre-orders

In early December, Sony opened pre-orders on PlayStation Direct in the US for certified refurbished PS5 Slim consoles. Reports from outlets including Gizmochina and TechRadar give these details:

- Digital Edition bundle: $499. Disc bundle: $549.
- That is about $100 less than Sony's current list prices for new consoles, which Sony has raised more than once as component costs have climbed.
- Shipping is listed for December 18, so delivery before Christmas is likely but not guaranteed.
- Each comes with a 12-month warranty, and orders may be limited per household.

Prices at other retailers vary, and some refurbished consoles are listed at or near the new price. Compare before you buy.

## Is a refurbished PS5 worth it?

A refurbished console from Sony itself is checked, repaired where needed, and comes with a warranty, so it is a sensible way to get a PS5 this month. A "refurbished" console from an unknown seller is a different thing: ask who refurbished it and what warranty you get, and walk away if the answer is vague.

## PS5 scams to watch for this Christmas

When something is sold out, fake sellers appear. Watch for:

- Social media posts and messages offering PS5s "in stock now" at a discount, paid by bank transfer, UPI to a person, gift cards or crypto.
- Lookalike store websites and apps. Check the address carefully and open the store yourself instead of tapping an ad. Our guide to [spotting fake shopping apps](/blog/black-friday-fake-shopping-apps) covers this.
- "Your order is delayed, pay a small fee" texts. Check the order in the real store app instead. See [fake delivery texts](/blog/fake-delivery-text-scam).
- Listings with only photos of the box, or a seller who won't meet or use a platform with buyer protection.

Pay with a card or a payment method that offers buyer protection, and never pay a stranger to "hold" a console for you.

## Frequently asked questions

When will PS5 stock come back? Sony hasn't given a date. Some reports expect supply and prices to settle in early 2027.

Can I buy Sony's refurbished PS5 outside the US? The pre-orders reported so far are on PlayStation Direct in the US. Check Sony's official store for your country.

Is GTA 6 included? Check the bundle you are buying: the refurbished bundles are sold as console bundles, and the game may not be included.

Sources: PlayStation Direct, Gizmochina, TechRadar and Tom's Guide stock coverage, December 2–4, 2026.`,
  },
  {
    slug: 'gaming-news-this-week-steam-next-fest-cancelled',
    title: 'Gaming news this week: Steam Next Fest cancelled, the GTA 6 port fight and The Game Awards',
    excerpt: 'Valve cancels the February 2027 Steam Next Fest, Take-Two goes after unofficial GTA 6 PC ports, and The Game Awards arrive on December 10.',
    category: 'gaming',
    date: '2026-12-04',
    body: `The week's biggest talking points in gaming, explained in plain words.

## Valve cancels the February 2027 Steam Next Fest

Valve has called off the Steam Next Fest planned for February 22 to March 1, 2027. Next Fest is the free demo festival that gives small studios their biggest shot at attention on Steam, so the decision has upset a lot of developers.

Valve's reason is a backlog. It says a sharp rise in new games, demos and developers signing up has left its review team overwhelmed, and new developers are waiting longer than usual to get onto Steam. Many players and reporters link that flood to the surge of quickly made, AI-generated games. Valve says the next Next Fest will be in June 2027 and that it will share an update early in 2027. Demos can still be released outside the festival once they pass review.

Why it matters: if you play indie games, expect fewer big demo weeks in early 2027, and more noise in Steam's new releases while Valve catches up.

## GTA 6 on PC: Take-Two goes after unofficial ports

GTA 6 is only on PS5 and Xbox Series X|S, but fan projects claiming to bring it to PC have been circulating. Reports say Take-Two has been issuing takedowns against them. Meanwhile, fake "GTA 6 PC" and "GTA 6 APK" downloads are spreading malware. We explain how to spot them in [why every GTA 6 PC or mobile download is fake](/blog/gta-6-pc-mobile-download-fake).

## The PS5 shortage

GTA 6 demand has left new PS5 consoles sold out on Sony's US store, and Sony is now taking pre-orders for refurbished consoles. Prices and what to watch for are in our [PS5 refurbished guide](/blog/ps5-sold-out-refurbished-gta-6).

## The Game Awards 2026: December 10

The Game Awards are set for December 10 at the Peacock Theater in Los Angeles. Expect new game announcements and trailers alongside the awards. With GTA 6 launching in November, its place in the awards is already one of the most-argued topics of the year.

## Your quick-play break

Between the trailers and the takedowns, our [free browser games](/games) are one tap away. No download, no sign-up.

Sources: Valve's announcement as reported by Shacknews, Video Games Chronicle and TechRadar (December 1, 2026); Sony PlayStation Direct; Malwarebytes. We update this page as stories develop.`,
  },
  {
    slug: 'black-friday-fake-shopping-apps',
    title: 'Black Friday 2026: how to spot fake shopping apps and deals',
    excerpt: 'Fake shopping apps and lookalike stores peak around Black Friday. Six checks that tell a real deal from a trap, and what to do if you already paid.',
    category: 'safety',
    date: '2026-11-27',
    body: `Black Friday and Cyber Monday are the busiest shopping days of the year, and scammers plan for them. Alongside fake websites, there are fake shopping apps that copy the look of well-known stores so they can collect your login and card details. The good news: most of them fail a few simple checks.

## Why fake shopping apps work so well right now

Deals really are bigger this week, so a huge discount doesn't feel suspicious. You are also more likely to tap an ad or a link in a message, and to install an app quickly so you don't miss a sale. Scammers use all three of those habits.

## 6 signs a shopping app or deal is fake

- The app isn't in the official store. A link that downloads an APK file, or a message telling you to install the "sale version" of an app, is the biggest warning sign of all.
- The developer name doesn't match the brand. Open the store listing and check who published it. Fake apps use names that are almost right, or add words like "Outlet", "Deals" or "Official Sale".
- The price is impossible. Brand-new phones, sneakers or electronics at 80 to 90% off, with only a few left, are bait.
- It asks for permissions a store doesn't need, such as access to your SMS, contacts, accessibility settings or other apps. See [which permissions are safe to allow](/blog/which-app-permissions-to-allow).
- It only takes unusual payments: bank transfer, gift cards, crypto or a UPI ID belonging to a person instead of a business.
- It has very few or very new reviews, or lots of short five-star reviews posted on the same days.

## Safer ways to shop this week

Type the store's address yourself, or open the store's app from your home screen, instead of tapping links in ads, texts or social posts. Pay with a card or a payment method that offers buyer protection. Turn on two-step login for your main shopping accounts. And if a deal only exists in one message and nowhere on the store's real site, treat it as fake.

## "Your order is on hold" and delivery texts

Around big sales you'll also get messages saying a parcel couldn't be delivered or an order needs confirming. Check the order inside the real store app instead of following the link. We explain this scam in [how to spot fake delivery texts](/blog/fake-delivery-text-scam).

## What to do if you already paid

Contact your bank or card provider straight away and ask them to block the card and dispute the payment. Change the password for any account you entered on the fake app, then uninstall it. In India, report online fraud on the national cybercrime helpline, 1930, or at cybercrime.gov.in. Elsewhere, report it to your national fraud or consumer agency.

## Frequently asked questions

Can a fake app really be in the Play Store or App Store? Rarely, but it happens. Stores remove scam apps when they find them, so being in the store is a good sign, not a guarantee. Still check the developer name and reviews.

Is a website deal safer than an app deal? Neither is automatically safe. What matters is that you reached the real store yourself, rather than through a link someone sent you.

Where can I find shopping apps from real brands? Browse our [shopping apps](/categories/shopping): every listing links to the official store page, never to a downloaded file.`,
  },
  {
    slug: 'upi-scams-2026-how-to-stay-safe',
    title: 'UPI scams in 2026: 6 tricks and how to stay safe',
    excerpt: 'Collect requests disguised as refunds, fake QR codes, screen-sharing apps and more. How each UPI scam works and the habits that stop all of them.',
    category: 'money',
    date: '2026-11-27',
    body: `UPI makes paying anyone take two seconds. That speed is exactly what scammers rely on: most UPI fraud works by getting you to approve something before you've had time to think. Here are the tricks banks and payment companies warn about most often, and the few habits that protect you from all of them.

## The one rule that stops most UPI scams

You never need to enter your UPI PIN to receive money. The PIN is only for sending money or checking your balance. If anyone asks you to enter your PIN to "receive a refund", "claim cashback" or "verify your account", it is a scam.

## 6 common UPI scams

- Collect requests disguised as refunds. A payment request arrives that says "refund" or "cashback". Approving it with your PIN sends money out of your account.
- Fake or swapped QR codes. Scanning a QR code is for paying someone. A code sent to you "to receive money", or a sticker placed over a shop's real code, sends your money to the scammer.
- Screen-sharing apps. A caller pretending to be from your bank asks you to install an app to "fix a problem". These apps let them see your screen, OTPs and banking apps.
- Lookalike UPI IDs. Names that differ by one letter from a real business or person, so the payment looks right at a glance.
- Fake payment screenshots. Sellers are shown an edited screenshot of a "successful" payment that never happened. Always check your own bank or UPI app.
- SIM swap. A scammer gets a duplicate of your SIM and with it your OTPs. If your phone suddenly loses signal for no reason, call your mobile operator.

## Habits that keep you safe

- Never share your UPI PIN or an OTP with anyone, including people who say they're from your bank.
- Decline any payment request you don't recognise. Real refunds arrive without you doing anything.
- Don't install apps because a caller or message tells you to. Banks don't ask you to.
- Before paying, check the name the UPI app shows for the receiver, not just the number or ID.
- Use only official banking and payment apps from the Play Store or App Store. See our [banking apps](/categories/banking).
- Set a daily UPI limit in your app that fits how you actually spend.

## What to do if you've been scammed

Act fast: the sooner you report it, the better the chance of stopping the money. Call your bank's official helpline to block your UPI and dispute the transaction, and report it on the national cybercrime helpline, 1930, or at cybercrime.gov.in. Keep screenshots of the messages, numbers and transaction IDs.

## Frequently asked questions

Do I need my UPI PIN to receive money? No. Receiving money never needs your PIN. Only sending money or checking your balance does.

Can someone take money with just my UPI ID? Not on their own. They need you to approve a request or enter your PIN, which is why the scams above all try to get you to do one of those.

Is it safe to scan QR codes in shops? Yes, if you scan the shop's own code to pay them, and the name shown in your UPI app matches the shop. Be careful of codes that look stuck on top of another one.`,
  },
  {
    slug: 'rbi-digital-lending-rules-loan-apps',
    title: 'RBI loan app rules: what a real lender must show you',
    excerpt: "India's Digital Lending Directions set out what every loan app must tell you up front. Here's what to look for, in plain words, before you accept any loan.",
    category: 'money',
    date: '2026-11-27',
    body: `Borrowing through an app can be quick and fair, or it can go very wrong. In India, the Reserve Bank of India's Digital Lending Directions, 2025 set out what regulated lenders and their apps have to do. Knowing the basics makes it much easier to tell a real lender from a dangerous one.

## Who the rules apply to

The rules cover loans from banks, cooperative banks and non-banking financial companies (NBFCs), including when they lend through a partner app. The lender stays responsible for what its app partners do. So a real loan app should always tell you which regulated bank or NBFC is actually giving you the loan.

## What a legitimate loan app should show you

- The lender's name: the bank or NBFC that actually provides the loan, not just the app's brand.
- A Key Facts Statement (KFS) before you sign. It sets out the loan amount, the term, the full cost and the repayment schedule in one standard format.
- The annual percentage rate (APR). This includes interest and fees, so it is the fairest number for comparing loans.
- The monthly or instalment repayment and any penal charges for paying late.
- If the app shows offers from several lenders, it should show each lender's offer side by side, without pushing you towards one with tricks.

The rules also say lenders must ask about your situation, such as your age, job and income, before lending. Your credit limit shouldn't go up automatically without you asking for it.

## Red flags that mean "walk away"

- No lender name, or the app won't say which bank or NBFC is lending.
- Fees taken before the loan is paid out, or a "processing fee" that must be paid to a personal account.
- No Key Facts Statement, or an APR that's hidden or missing.
- The app wants access to your contacts, photos or call logs.
- Threats, harassment, or messages to your family and friends when a payment is late.

We cover more in [7 warning signs of a fake loan app](/blog/warning-signs-fake-loan-app).

## How to check a lender

Search the lender's name on the RBI's official website to confirm it is a registered bank or NBFC, and check that the app in the store is published by that company or a partner it names on its own website. If something is unclear, don't borrow until it is.

## Frequently asked questions

What is a Key Facts Statement? A one-page summary every regulated lender must give you before the loan, with the amount, term, APR, total cost and repayment schedule in a standard format, so loans are easy to compare.

What is APR and why does it matter? APR is the yearly cost of the loan including fees, not just the interest rate. Two loans with the same interest rate can have very different APRs.

Can a loan app access my contacts? A legitimate lender has no reason to read your contacts, photos or call logs. Refuse those permissions and treat the request as a warning sign.

Where can I compare loan apps? Our [small loans category](/categories/loans) lists lenders with links to their official store pages. Always read the Key Facts Statement in the app before you accept an offer, and see our [loan checklist](/blog/before-instant-loan-checklist).`,
  },
  {
    slug: 'fake-trading-app-scam',
    title: 'Fake trading apps: how the scam works and how to spot one',
    excerpt: 'Fake trading and crypto apps show "profits" you can never withdraw. How the scam works, and how to check any platform in five minutes.',
    category: 'safety',
    date: '2026-11-27',
    body: `Financial regulators in several countries, including SEBI in India, the FCA in the UK and ASIC in Australia, are warning about the same scam: fake trading and crypto apps that show you growing profits, then never let you take your money out.

## How the scam usually works

- Trust first. You're added to a "stock tips" or "trading signals" group on WhatsApp or Telegram, or meet a friendly "investor" on social media or a dating app. Some scams use fake celebrity videos or news articles.
- The app. You're asked to install a trading app or open a website, sometimes from a link instead of an official store.
- Fake profits. Small first deposits show big gains on screen. Sometimes a small withdrawal works, to win your trust.
- Pressure to deposit more. "Special" trades, IPO allotments or VIP levels need a bigger deposit, often to a personal bank account or UPI ID.
- No way out. When you try to withdraw, you're told to pay a "tax", "fee" or "unlock charge" first. The money is gone.

## Red flags

- Guaranteed or very high returns, especially "daily" profits.
- Advice that comes from a chat group or a stranger, not from a regulated broker.
- Deposits to a person's account, a UPI ID or crypto, instead of to the platform's own regulated account.
- Fees you must pay before you can withdraw.
- An app downloaded from a link, or a store listing with a developer name that doesn't match the company.

## How to check a trading platform in five minutes

- Find the company's regulator. In India, check SEBI's registered intermediaries; in the UK, the FCA register; elsewhere, your national regulator.
- Check the regulator's warning list. Many regulators publish lists of known fake platforms.
- Make sure the app in the store is published by that same regulated company.
- Search the platform's name with the words "scam" or "withdrawal".
- Start with an amount you can afford to lose, and test a withdrawal before adding more.

Trading and crypto are risky even on real platforms. Browse [trading apps](/categories/trading) and [crypto apps](/categories/crypto) on OshAds, where every listing links to the official store, and read the risk notice on each listing.

## If you think you've been scammed

Stop paying. Any "fee to withdraw" only adds to the loss. Contact your bank immediately, report it to your regulator and, in India, to the cybercrime helpline 1930 or cybercrime.gov.in. Be wary of "recovery agents" who promise to get your money back for a fee: they're often the same scammers.

## Frequently asked questions

Can a fake trading app be in the Play Store? Fake apps have reached official stores before and are removed when found. Check that the developer is a regulated company, not just that the app is in a store.

Why can I see profits if it's fake? The numbers on screen are made up by the scammers. Nothing is actually traded.

Is a real platform guaranteed to make money? No. Real trading carries a real risk of loss. A platform that promises guaranteed returns is a warning sign in itself.`,
  },
  {
    slug: 'fake-delivery-text-scam',
    title: 'Fake delivery texts: how to spot the parcel scam',
    excerpt: 'Delivery scam texts surge during the holiday season. How to tell a real courier message from a fake one, and what to do if you clicked.',
    category: 'safety',
    date: '2026-11-27',
    body: `"We tried to deliver your parcel. Reschedule here." During sale season almost everyone is waiting for a delivery, so this message feels believable. It is one of the most common scams of the holidays.

## How the scam works

The text or email says a delivery failed, an address is incomplete, or a small fee is due. The link opens a page that looks like a real courier or postal service. It asks you to pay a tiny "redelivery fee" or confirm your details. What it's really after is your card number, bank details or login, and sometimes it asks you to install an app that can read your messages.

## Signs a delivery message is fake

- You weren't expecting anything from that courier, or the message doesn't name the store you ordered from.
- It asks for a fee to redeliver or release a parcel.
- The link is a strange or shortened address, not the courier's real website.
- It creates urgency: "today only", "the parcel will be returned".
- It asks you to install an app or update one through a link.

## What to do instead

Track your parcel from the store's own app or website, where your real order and tracking number are. If you need the courier, type its website address yourself. Never install an app from a link in a message. On Android, keep "install unknown apps" switched off. Our guide to [checking an app is safe](/blog/check-app-safe-before-install) explains why.

## If you clicked or paid

If you entered card details, call your bank to block the card. If you installed an app, uninstall it, then change your banking and email passwords from another device. In India, report it at cybercrime.gov.in or call 1930. You can also forward scam texts to your mobile operator's spam reporting number.

## Frequently asked questions

Do real couriers ask for fees by text? Some genuine customs or duty charges exist, but you can always check them on the courier's official website or app with your tracking number. Never pay through a link in a text.

I only clicked the link and didn't enter anything. Am I safe? Usually, yes. Close the page, don't enter details, and don't install anything. Keep your phone's software up to date.

How do I avoid this during big sales? Keep track of what you ordered and where, and check deliveries only in the store's app. Read our [Black Friday shopping safety guide](/blog/black-friday-fake-shopping-apps).`,
  },
  {
    slug: 'free-games-no-download',
    title: 'Free games you can play in your browser with no download',
    excerpt: 'Quick puzzle and arcade games that run in your browser: no install, no sign-up, nothing to update. Where to play and how to score higher.',
    category: 'games',
    date: '2026-11-27',
    body: `Sometimes you want a five-minute game without installing yet another app, creating an account or giving away permissions. Browser games are perfect for that: open the page and play.

## Why play in the browser

- Nothing to install, so no storage used and no permissions to worry about.
- No sign-up and no personal details.
- Works on your phone, tablet or computer.
- Close the tab and it's gone. Nothing running in the background.

## Free games you can play right now on OshAds

All of these run in your browser at [OshAds games](/games), free and with no sign-up. Your best scores are saved on your device.

- Farm Stand: pick crops, stock your stall, serve customers and grow your farm with upgrades and helpers.
- Memory Match: flip cards and pair the app logos in as few moves as you can.
- Word Search: find the hidden words against the clock.
- Bubble Shooter: aim, match three of a colour and clear the board.
- Snake: eat, grow longer and don't crash into yourself.
- Color Sort: pour the colours until every tube holds just one.
- Block Puzzle: place the pieces to fill rows and clear lines.

## Tips to get better scores

Each game rewards a little planning. For Color Sort, keep one tube empty for as long as you can: our [Color Sort tips](/blog/color-sort-tips) explain why. In Block Puzzle, protect a clear space for the big pieces; see our [Block Puzzle strategy](/blog/block-puzzle-strategy). In Farm Stand, buy the bigger basket early, then hire a helper so the farm runs while you serve customers.

## Are browser games safe?

Games that run on a well-known site with HTTPS, and don't ask you to download anything, are generally safe. Be careful with pages that suddenly ask you to "install a plugin", "update your player" or download an APK to keep playing. A real browser game never needs that.

## Frequently asked questions

Do I need an account to save my score? No. On OshAds your best scores are saved in your browser on that device.

Do these games work offline? They need the page to load first, so you need a connection to start.

Are the games really free? Yes. There's nothing to buy, and the coins in Farm Stand are just for the game.`,
  },
  {
    slug: 'check-app-safe-before-install',
    title: 'How to check an app is safe before you install it',
    excerpt: 'Five quick checks that take two minutes and catch most fake or risky apps before they reach your phone.',
    category: 'safety',
    date: '2026-11-04',
    body: `Most risky apps give themselves away before you ever tap Install. These checks take about two minutes.

## 1. Install from the official store

Use Google Play or the App Store. Be careful with APK files sent over WhatsApp, Telegram or SMS, because they skip the checks the stores run.

## 2. Check who made it

Open the listing and look at the developer name. Does it match the company you expected? Search for the company's official website and see whether it links to the same app. Fake apps often copy a well-known name and logo with a small change in spelling.

## 3. Read the newest reviews

Sort reviews by newest rather than most helpful. Many short five-star reviews posted close together, next to detailed one-star complaints, is a warning sign.

## 4. Look at the permissions

Ask whether each permission makes sense for what the app does. A torch app has no reason to read your contacts. We cover this in [which app permissions to allow](/blog/which-app-permissions-to-allow).

## 5. Check the privacy policy exists

A real company has a privacy policy with a working contact address. If the link is missing or broken, think twice.

## If something feels wrong

Don't install it. If you've already installed it and shared any banking details, contact your bank straight away. In India you can also call the cyber crime helpline on 1930 or report at cybercrime.gov.in.

## 6. Check downloads and the last update

A popular, well-maintained app usually has a large number of downloads and has been updated in the last few months. A brand-new app with a famous name and very few downloads is often a copy.

## Extra checks for money apps

Loan, banking, trading and crypto apps handle your money, so check one more thing: the company behind the app should be licensed by your country's financial regulator. Search the company name on the regulator's website. Our guides to [loan apps](/categories/loans), [trading apps](/categories/trading) and [crypto apps](/categories/crypto) explain what to look for in each.

## Frequently asked questions

Is every app in the Play Store or App Store safe? Stores check apps and remove harmful ones, but some get through for a while. The official store is the safest place to start, not a guarantee, so still run the checks above.

Should I install apps from links in messages? No. Links in WhatsApp, Telegram or SMS that download an APK file skip the store's checks. If an app is real, you can find it in the official store yourself.

What if I already installed a suspicious app? Uninstall it, check your bank and UPI apps for anything unusual, and change any passwords you typed into it. Read about [fake delivery texts](/blog/fake-delivery-text-scam), one of the most common ways these apps arrive.`,
  },
  {
    slug: 'which-app-permissions-to-allow',
    title: 'Which app permissions should you actually allow?',
    excerpt: 'A plain guide to camera, contacts, location and SMS permissions, and when to say no.',
    category: 'safety',
    date: '2026-11-04',
    body: `When an app asks for a permission, one question usually settles it: does this feature need it?

## Usually fine, when there's a clear reason

- Camera, for scanning a QR code or taking a photo in the app
- Microphone, for voice notes or calls
- Location, for maps, delivery or cab apps, ideally only while using the app
- Notifications, if you actually want the alerts

## Be careful with

- Contacts, which share other people's details as well as yours
- SMS, which can include bank messages and one-time passwords
- Photos and files, where you should pick selected items if your phone offers that
- Accessibility access, which can let an app read your screen and act for you

## Tips that help

- Choose "Only this time" or "While using the app" when you can.
- Deny first. If a feature needs a permission, the app will ask again when you use it.
- Review old apps now and then in your phone's settings, under Privacy or Permissions.

If an app refuses to work at all unless you allow something unrelated to what it does, that's a good reason to remove it.

## How to check and change permissions later

- Android: open Settings, then Apps, choose the app, then Permissions. Many phones also have a Privacy dashboard that shows which apps used the camera, microphone or location recently.
- iPhone: open Settings, then Privacy & Security, and choose a permission such as Location or Photos to see which apps have it.

## Permissions money apps should never need

A loan, banking or payment app has no reason to read your contacts, photos or call logs, or to take accessibility control of your screen. Scam loan apps use contacts and photos to pressure borrowers. Read the [7 warning signs of a fake loan app](/blog/warning-signs-fake-loan-app).

## Frequently asked questions

Is it safe to give an app my location? Yes, for apps that clearly need it, such as maps, delivery or ride apps. Choose "While using the app" so it can't track you in the background.

Why does a game want access to my files? Some games save data or let you share screenshots, but most don't need broad file access. Deny it and see if the game still works.

What is accessibility access and why is it risky? It lets an app read what's on your screen and tap for you. It's meant for people who need assistive tools. Malicious apps abuse it to read one-time passwords, so only allow it for apps you fully trust.`,
  },
  {
    slug: 'warning-signs-fake-loan-app',
    title: '7 warning signs of a fake loan app',
    excerpt: 'Fake loan apps follow a pattern. Learn the warning signs before you share your details.',
    category: 'money',
    date: '2026-11-04',
    body: `Fake lending apps tend to follow the same pattern. Any one of these signs is reason to stop.

## The warning signs

- It asks for money first. A "processing fee" or "insurance" paid before the loan arrives is a classic scam.
- It can't name its lender. In India a real lending app should tell you which bank or RBI-registered NBFC is behind the loan.
- It wants your contacts or photos. Scam apps use these to shame borrowers into paying.
- It promises approval for anyone, with no checks at all.
- It hides the cost. You should see the interest rate, fees and repayment dates before you agree.
- It came through a link. The app arrived as an APK over WhatsApp, SMS or Telegram.
- It rushes you. Countdown timers and "offer ends today" are there to stop you from thinking.

## What to do

Check the lender's name on the RBI website before you borrow. Read [what to check before taking a loan on your phone](/blog/before-instant-loan-checklist) too.

If you're being threatened or harassed, keep the messages as evidence and report it on 1930 or at cybercrime.gov.in. You can also tell your local police.

## How fake loan apps trap people

The pattern is usually the same: a fast "approval", a small loan with a large amount deducted as fees, a very short repayment period, and then threats when the payment is late, often aimed at the borrower's family and friends. Some apps keep demanding money even after the loan is repaid.

## Frequently asked questions

How do I know a loan app is genuine? It names the licensed lender, shows the full cost before you accept, doesn't ask for contacts or photos, and comes from the official app store. In India, see [what a real lender must show you under RBI rules](/blog/rbi-digital-lending-rules-loan-apps).

What should I do if a loan app is harassing me? Don't pay anything extra out of fear. Keep screenshots of every message, report it on 1930 or at cybercrime.gov.in, tell your local police, and warn your contacts not to respond.

Where can I find loan apps from licensed lenders? Our [small loans category](/categories/loans) links to each app's official store page. Always check the lender yourself before you borrow.

This article is general information, not financial advice.`,
  },
  {
    slug: 'before-instant-loan-checklist',
    title: 'What to check before taking a loan on your phone',
    excerpt: 'A short checklist on total cost, fees and repayment, so a quick loan doesn’t become an expensive one.',
    category: 'money',
    date: '2026-11-04',
    body: `Loan apps make borrowing fast, which also makes it easy to skip the details. Run through this list first.

## Look at the total cost

The monthly rate alone doesn't tell you much. Ask how much you'll repay in total, and compare that with the amount you actually receive. Fees taken out at the start mean you get less than the loan amount.

## Read these before you agree

- The annual percentage rate (APR), which includes fees as well as interest
- The processing fee, and whether it's deducted upfront
- Late payment charges
- Whether you can repay early, and if that costs extra
- The exact repayment dates and amounts

## Check who's lending

Find the name of the bank or NBFC on the loan agreement, not just the app's brand name. You should receive the terms in writing before you accept.

## Ask whether you need it

Short-term loans are often expensive. Before you borrow, check whether the amount fits your next month's budget with room to spare. Taking one loan to repay another is usually how debt gets out of control.

## A quick example

Here's why the total cost matters more than the headline rate. Suppose an app approves a loan of 10,000 but deducts a 2,000 processing fee, so 8,000 reaches your account. If you must repay 10,500 in 30 days, you're paying 2,500 to borrow 8,000 for a month. That's over 30% in a single month, far more than the interest rate on the screen suggests. (These numbers are only an illustration.)

## Signs you can afford it

- The repayment fits next month's budget after rent, bills and food.
- You aren't borrowing to repay another loan.
- You have a plan if your income is late.

## Frequently asked questions

What is APR? The annual percentage rate: the yearly cost of the loan including fees, not just interest. It's the best single number for comparing loans.

Can I repay a loan early? Many lenders allow it, sometimes with a fee. Check the agreement before you sign.

What happens if I miss a payment? You'll usually pay a late fee, and the missed payment may be reported to credit bureaus. Contact the lender before the due date if you're struggling.

Where do I compare loan apps? Start with our [small loans category](/categories/loans) and the [7 warning signs of a fake loan app](/blog/warning-signs-fake-loan-app).

This article is general information, not financial advice. Terms differ between lenders, so always confirm them with the lender directly.`,
  },
  {
    slug: 'free-up-phone-storage',
    title: 'Phone storage full? Clear space without deleting your photos',
    excerpt: 'Simple steps for Android and iPhone that free up space in a few minutes.',
    category: 'guides',
    date: '2026-11-04',
    body: `Before you delete anything you care about, try these steps.

## Start with the biggest apps

Your phone can show what's using space. On Android, open Settings and look for Storage. On iPhone, go to Settings, General, then iPhone Storage. Sort by size and remove apps you no longer use.

## Clean up WhatsApp

Forwarded videos and images pile up quickly. WhatsApp has a storage tool under Settings, Storage and data, where you can review and delete large files.

## Clear what's safe to clear

- Old downloads, especially PDFs, videos and installers
- Offline videos and music you've finished with
- Cached data, on Android, for apps that use a lot

## Back up, then remove

Copy photos to a cloud service or a computer. Check they've arrived safely before you delete anything from the phone.

Looking for lighter apps to replace the heavy ones? [Explore apps on OshAds](/explore).

## Let your phone tidy itself

- iPhone: turn on Offload Unused Apps (Settings, then App Store). It removes apps you don't use but keeps their data, so you can reinstall them later.
- Android: the Files by Google app has a Clean tab that finds duplicates, large files and junk.
- Google Photos and iCloud Photos can remove the full-size copies from your phone after they're safely backed up.

## Play games without installing them

Games are often among the largest apps on a phone. If you just want a quick break, [free browser games](/blog/free-games-no-download) need no storage at all.

## Frequently asked questions

Will clearing cache delete my data? Clearing an app's cache removes temporary files, not your account or messages. Clearing storage or data does reset the app, so be careful with that option.

Why is "System" or "Other" using so much space? It includes the operating system, caches and temporary files. Restarting your phone and installing updates often shrinks it.

Is it safe to use storage-cleaner apps? Your phone's built-in tools and well-known apps from the official store are enough. Avoid cleaner apps that ask for broad permissions or show lots of ads.

Looking for lighter apps to replace the heavy ones? [Explore apps on OshAds](/explore).`,
  },
  {
    slug: 'color-sort-tips',
    title: 'Color Sort tips: how to solve the puzzle in fewer moves',
    excerpt: 'Keep an empty bottle free, plan your pours, and use these tips to beat your best score.',
    category: 'games',
    date: '2026-11-04',
    body: `Color Sort looks simple, but a couple of careless pours can leave you stuck. Your best score here is the fewest moves.

## How it works

Each bottle holds four units. You can pour only onto the same colour or into an empty bottle, and the pour moves as much of the top colour as fits. You win when every bottle holds a single colour or is empty.

## Tips

- Protect your empty bottles. They're your most useful resource, so don't fill one without a plan.
- Look before you pour. Find the colour that's closest to being complete and work on that first.
- Pour onto matching tops first. Those moves use no empty space.
- Watch for buried colours. If a colour sits at the bottom of several bottles, clear those bottles early.

## Got stuck?

Some random deals are harder than others, and a few may have no solution. If the game says no moves are left, tap New game and try again.

## A simple plan for every level

- First, make every pour that lands on a matching colour.
- Next, use an empty bottle to free the colour that's buried under the fewest others.
- Finish one bottle completely before starting the next. A completed bottle is out of the way for good.

## Frequently asked questions

Is Color Sort free? Yes. It runs in your browser on OshAds with no download and no sign-up.

Does every level have a solution? Most do, but random deals can occasionally be impossible. Start a new game if you're truly stuck.

How is the score counted? Your best result is the fewest moves to finish, saved in your browser.

Want more quick games? See our list of [free games with no download](/blog/free-games-no-download).

[Play Color Sort free](/games/colorsort)`,
  },
  {
    slug: 'block-puzzle-strategy',
    title: 'Block Puzzle strategy: keep the board clear for longer',
    excerpt: 'Where to place big pieces, why edges matter, and how to score bigger line clears.',
    category: 'games',
    date: '2026-11-04',
    body: `In Block Puzzle you place three pieces at a time on an 8×8 board. Full rows and columns clear. The game ends when none of your remaining pieces fits.

## Tips

- Always leave room for the big square. The 3×3 piece needs a large open area, and it ends more games than any other piece.
- Build from the edges. Keep open space together in one area rather than scattered in small gaps.
- Look at all three pieces first. The order you place them in matters as much as where.
- Clear several lines at once. Points grow quickly with each extra line, so two lines together score more than two lines separately.
- Don't rush single clears. If the board is mostly empty, set up a bigger clear instead.

## Common mistakes

- Filling the middle of the board first, which splits the open space into small pockets.
- Leaving single-cell holes that only the smallest piece can fill.
- Placing a long line piece across the board when it could sit along an edge.

## Frequently asked questions

Can you rotate pieces? No. Pieces are placed as shown, which is why planning the order of all three matters.

When does the game end? When none of your three remaining pieces fits anywhere on the board.

Where can I play? Block Puzzle runs free in your browser on OshAds, with no download. See our list of [free browser games](/blog/free-games-no-download).

[Play Block Puzzle free](/games/blocks)`,
  },
]
