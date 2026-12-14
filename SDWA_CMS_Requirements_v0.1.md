# CMS Requirements for Sundargarh District Wushu Association (SDWA)

- **Name:** Sudip Chatterjee  
- **District:** Sundargarh  
- **Date:** 2026-12-14  
- **Version:** Version 0.1  
- **Project:** Sundargarh District Wushu Association (SDWA) Website & Admin Panel  

---

## Part A. Admin panel map

| Admin screen | Changes which visitor page | Type | Word |
| --- | --- | --- | --- |
| Navbar labels | Topbar & Footer navigation | Navbar | `navbar` |
| Look & site settings | Global theme, logo, fonts, Home preview limits | Settings | `look` |
| Home display limits | Home (news, dojos, gallery, testimonial counts) | Settings | `homedisplay` |
| Topbar copy & CTA | Header bar on all pages | One | `topbar` |
| News ticker settings | Scrolling bulletin strip above header | One | `ticker` |
| Hero banner | Home (top hero section & 3-card showcase) | One | `hero` |
| Disciplines overview | Home (Taolu & Sanda overview section) | One | `disciplines` |
| Achievement spotlight | Home & Achievements (featured spotlight) | One | `spotlight` |
| Affiliations | Home (recognised sporting governance) | Many | `affiliations` |
| Corporate & state partners | Home (state & CSR partners) | Many | `partners` |
| Testimonials | Home & About (athlete, parent & coach quotes) | Many | `testimonials` |
| About intro & story | About (story, notice & section headings) | One | `aboutintro` |
| Vision & mission | About (district vision & threefold mission) | One | `vision` |
| Core values | About (Discipline, Strength, Unity) | One | `values` |
| Governance pathway | About (SDWA → WAO → WAI → IWUF/MYAS) | Many | `pathway` |
| Members & office-bearers | About (Executive Committee tree & Technical coaches) | Many | `members` |
| Dojo localities | Dojos (filter pills) & Contact (block dropdown) | Many | `localities` |
| Dojos & block hubs | Dojos & Home (Dojo Quick-Links preview) | Many | `dojos` |
| Dojo page notes | Dojos (SAI SAG clarification & affiliation checklist) | One | `dojonotes` |
| Events & trials | Events & Trials, Events calendar & Bulletin ticker | Many | `events` |
| Event categories | Events & Trials (milestone filter tabs) | Many | `eventcategories` |
| Trial sub-events & docs | Events & Trials (Taolu, Sanda & mandatory docs tabs) | Many | `subevents` |
| Gallery albums & photos | Gallery (albums & photos) & Home (gallery preview) | Many | `photos` |
| Gallery videos | Gallery (Video Gallery tab) | Many | `videos` |
| Gallery categories | Gallery (photo & video category filter tabs) | Many | `gallerycategories` |
| Achievements | Achievements & Home (medal stats & tallies) | Many | `achievements` |
| Achievement categories | Achievements (competition-level filter tabs) | Many | `achievementcategories` |
| News & circulars | News, Home (Latest News row) & Bulletin ticker | Many | `news` |
| News categories | News (category filter tabs) | Many | `newscategories` |
| FAQs | FAQs (accordion questions & answers) | Many | `faqs` |
| Contact details | Contact (Secretariat, WAO, club desks) & Footer | One | `contact` |
| District location map | Contact (Sundargarh District Map Pin & pins) | One | `map` |
| Enquiry topics | Contact (Enquiry Topic dropdown) | Many | `topics` |
| Contact messages | Form on Contact page | Sent by visitors | `messages` |
| Footer copy & notes | Footer on all pages | One | `footer` |
| Users | Not on the website | Account | `users` |
| Roles | Not on the website | Account | `roles` |
| My account | Not on the website | Account | `account` |

### Sections that are Home previews (no separate CMS screen)
- **Home — Latest News row:** Shows the newest visible items from `news`.
- **Home — Dojo Quick-Links:** Shows the first visible items from `dojos`.
- **Home — Athlete & Coach Testimonials:** Shows the first visible items from `testimonials`.
- **Home — Hero District Squad album count:** Reads visible albums from `photos`.

### Things kept fixed in code (and why)
- **Public navbar page routes (`/`, `/about`, `/dojos`, `/events`, `/gallery`, `/achievements`, `/news`, `/faqs`, `/contact`):** Fixed in `src/router.tsx` so editors cannot break deep links or remove core pages; only labels can be renamed via `navbar`.
- **Visitor Contact Form field labels & questions:** Fixed in `src/pages/ContactPage.tsx` so inbound `messages` always follow one structured schema.
- **Derived Events Calendar (`calendar.view`) & Achievement Medal Tallies:** Computed automatically from visible `events` and `achievements` records so counts and dates never go out of sync.
- **Total Dojo / News / Gallery / FAQ counts displayed on pages:** Counted automatically from visible items rather than typed by hand.
- **Inner Page Header Banners (`Dojos`, `Events`, `Gallery`, `Achievements`, `News`, `FAQs`, `Contact`):** Page title/breadcrumb banner copy and static backdrop references are kept fixed in each page component to align with the locked navbar routes (`About` page banner reads from `aboutintro`).

---

## Part B. Page sheets

### 1. Navbar labels (`navbar`)
1. **Name and word:** Navbar labels, `navbar`.
2. **What the visitor sees:** The 9 navigation items in the header topbar, mobile drawer, and footer Explore links.
3. **Type:** Navbar.
4. **Fields:** `shortLabel` (short text, required, max 20 chars, e.g., `"Dojos"`); `label` (short text, required, max 35 chars, e.g., `"Explore Dojos"`); `title` (short text, required, max 80 chars, e.g., `"Explore Dojos · Sundargarh District Wushu Association"`). Route `path` is fixed in code.
5. **The list screen:** Not needed.
6. **Order:** Fixed order matching the 9 public routes in `router.tsx`.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty labels or labels exceeding max length; show `"Label cannot be empty (max 20 characters)."`
9. **Hide/Show and Delete:** Not needed (core navigation links cannot be deleted or hidden).
10. **Permissions:** `navbar.view`, `navbar.edit` (Platform Admin only for `navbar.edit`).

### 2. Topbar copy & CTA (`topbar`)
1. **Name and word:** Topbar copy & CTA, `topbar`.
2. **What the visitor sees:** Association name, subtitle, share metadata, and primary CTA button in the floating top header and mobile drawer.
3. **Type:** One.
4. **Fields:** `brandTitle` (short text, required, max 40, e.g., `"Sundargarh District"`); `brandSubtitle` (short text, required, max 40, e.g., `"Wushu Association"`); `brandAriaLabel` (short text, required, max 80); `shareTitle` (short text, required, max 80); `shareText` (long text, required, max 200); `ctaLabel` (short text, required, max 25, e.g., `"Join a Dojo"`); `ctaPath` (pick from fixed routes, required); `drawerBrandTitle`, `drawerBrandSubtitle`, `drawerPrimaryCtaLabel`, `drawerPrimaryCtaPath`, `drawerSecondaryCtaLabel`, `drawerSecondaryCtaPath`.
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None (official emblem is locked in Platform Admin settings).
8. **Checks when saving:** Reject empty required text fields or invalid route selections.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `topbar.view`, `topbar.edit`.

### 3. News ticker settings (`ticker`)
1. **Name and word:** News ticker settings, `ticker`.
2. **What the visitor sees:** The scrolling bulletin strip above the top navigation bar (auto-pulls featured `events` and `news`, plus extra urgent notices).
3. **Type:** One.
4. **Fields:** `enabled` (yes or no, required, e.g., `true`); `badge` (short text, required, max 25, e.g., `"SDWA Bulletins"`); `extraAnnouncements` (list of short text lines, optional, max 160 chars each, e.g., `"WAI Athlete Portal ID mandatory for District Trials"`).
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty `badge` or announcement items over 160 characters.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `ticker.view`, `ticker.edit`.

### 4. Hero banner (`hero`)
1. **Name and word:** Hero banner, `hero`.
2. **What the visitor sees:** Home page top banner (kicker, two-part title, subtitle, primary/secondary buttons, background photo, and the 3 featured showcase cards in the 3D carousel).
3. **Type:** One.
4. **Fields:** `kicker` (short text, required, max 80); `titleLine1` (short text, required, max 40); `titleAccent` (short text, required, max 40); `subtitle` (long text, required, max 280); `backgroundImage` (image, required); `backgroundAlt` (short text, required, max 120); `primaryCtaLabel` (short text, required, max 30); `primaryCtaPath` (pick from fixed routes); `secondaryCtaLabel` (short text, required, max 35); `secondaryCtaPath` (pick from fixed routes); `galleryCardLabel`, `galleryCardImage`, `galleryCardAlt`, `eventsCardKicker`, `eventsCardVenue`, `eventsCardImage`, `eventsCardAlt`, `achievementsCardLabel`, `achievementsCardImage`, `achievementsCardAlt`.
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** Cloudinary images (`JPG`/`PNG`/`WebP`, max `5 MB` each, 1 image per field, required `alt` text max 120 chars).
8. **Checks when saving:** Require non-empty headings, valid fixed routes, and `alt` text whenever an image is set.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `hero.view`, `hero.edit`.

### 5. Disciplines overview (`disciplines`)
1. **Name and word:** Disciplines overview, `disciplines`.
2. **What the visitor sees:** Home page "Taolu & Sanda" two-card discipline section.
3. **Type:** One.
4. **Fields:** `kicker` (short text, required, max 60); `headingPrefix` (short text, required, max 30); `headingAccent` (short text, required, max 30); `intro` (long text, required, max 260); `cards` (two discipline objects: `indexLabel`, `watermark`, `title`, `description`, `primaryCtaLabel`, `primaryCtaTo`, `secondaryCtaLabel`, `secondaryCtaTo`).
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty titles or descriptions over 400 characters.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `disciplines.view`, `disciplines.edit`.

### 6. Achievement spotlight (`spotlight`)
1. **Name and word:** Achievement spotlight, `spotlight`.
2. **What the visitor sees:** The featured National Games athlete spotlight on Home and the top summary banner on Achievements.
3. **Type:** One.
4. **Fields:** `featuredAchievementId` (pick from `achievements` list, required); `kicker` (short text, required, max 50); `clubLocation` (short text, required, max 60); `eventBadge` (short text, required, max 40); `medalBadge` (short text, required, max 40); `locationBadge` (short text, required, max 40); `headlineSuffix` (short text, required, max 100); `narrativeExtension` (long text, required, max 400); `image` (image, required); `imageAlt` (short text, required, max 120); `bannerKicker`, `bannerHeadline`, `bannerSummary`. *(Medal summary numbers remain auto-calculated from `achievements`.)*
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** 1 Cloudinary image (`JPG`/`PNG`/`WebP`, max `5 MB`, required `alt` text).
8. **Checks when saving:** Selected `featuredAchievementId` must reference an existing achievement; require non-empty alt text.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `spotlight.view`, `spotlight.edit`.

### 7. Affiliations (`affiliations`)
1. **Name and word:** Affiliations, `affiliations`.
2. **What the visitor sees:** Home page "Recognised Sporting Governance" cards (WAO, WAI, OOA).
3. **Type:** Many.
4. **Fields:** `code` (short text, required, max 12, e.g., `"WAO"`); `name` (short text, required, max 80); `role` (short text, required, max 60); `note` (long text, required, max 300); `order` (number, optional, 1–999).
5. **The list screen:** Columns: Code, Name, Role, Order, Shown/Hidden. Search by name/code. 20 per page.
6. **Order:** By `order` ascending (admins can change order).
7. **Uploads:** None.
8. **Checks when saving:** `code`, `name`, `role`, and `note` cannot be empty.
9. **Hide/Show and Delete:** Starts shown; Delete confirms `"Delete this affiliation? This can't be undone."` Nothing linked; if empty, section renders no cards.
10. **Permissions:** `affiliations.view`, `affiliations.create`, `affiliations.edit`, `affiliations.hide`, `affiliations.delete`.

### 8. Corporate & state partners (`partners`)
1. **Name and word:** Corporate & state partners, `partners`.
2. **What the visitor sees:** Home page partner cards with logos and descriptions (OMC, Sports Odisha, SAIL RSP).
3. **Type:** Many.
4. **Fields:** `name` (short text, required, max 80); `note` (long text, required, max 280); `image` (image, required); `order` (number, optional, 1–999).
5. **The list screen:** Columns: Logo, Partner Name, Order, Shown/Hidden. Search by name. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** 1 Cloudinary logo image per partner (`PNG`/`WebP`/`JPG`, max `2 MB`, alt text auto-derived from partner name).
8. **Checks when saving:** Require non-empty `name`, `note`, and valid logo image.
9. **Hide/Show and Delete:** Starts hidden if awaiting sponsorship sign-off (or shown when ready); Delete confirms `"Delete this partner? This can't be undone."` If empty, partner grid hides cleanly.
10. **Permissions:** `partners.view`, `partners.create`, `partners.edit`, `partners.hide`, `partners.delete`.

### 9. Testimonials (`testimonials`)
1. **Name and word:** Testimonials, `testimonials`.
2. **What the visitor sees:** Quote cards on Home (preview) and About ("Athletes, Parents & Coaches").
3. **Type:** Many.
4. **Fields:** `name` (short text, required, max 80); `role` (short text, required, max 100); `affiliation` (short text, required, max 100); `quote` (long text, required, max 400); `verified` (yes or no, required — controls `[VERIFY]` vs `Verified` badge).
5. **The list screen:** Columns: Name, Affiliation, Verified, Shown/Hidden. Search by name/quote. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Require `name`, `role`, `affiliation`, and `quote` (max 400 chars).
9. **Hide/Show and Delete:** Starts hidden until quote consent is confirmed; Delete asks `"Delete this testimonial?"` If empty, testimonial band hides cleanly.
10. **Permissions:** `testimonials.view`, `testimonials.create`, `testimonials.edit`, `testimonials.hide`, `testimonials.delete`.

### 10. About intro & story (`aboutintro`)
1. **Name and word:** About intro & story, `aboutintro`.
2. **What the visitor sees:** About page header, mission/story section, photo card, and section headings including the office-bearer `[VERIFY]` notice.
3. **Type:** One.
4. **Fields:** `pageKicker`, `pageTitle`, `pageAccentWord`, `pageDescription`, `pageBackdropImage` (image), `storyKicker`, `storyHeadingPrefix`, `storyHeadingAccent`, `storyParagraph` (long text, max 900), `image` (image), `imageAlt` (short text, max 120), `imageKicker`, `imageCaption`, `pathwayKicker`, `pathwayHeadingPrefix`, `pathwayHeadingAccent`, `pathwayDescription`, `executiveKicker`, `executiveHeadingPrefix`, `executiveHeadingAccent`, `executiveNoticeTitle`, `executiveNoticeBody`, `technicalKicker`, `technicalHeadingPrefix`, `technicalHeadingAccent`.
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** 2 Cloudinary images (`pageBackdropImage`, `image`), max `5 MB` each, `WebP`/`JPG`/`PNG`, with alt text.
8. **Checks when saving:** Reject empty required story/heading fields or missing alt text.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `aboutintro.view`, `aboutintro.edit`.

### 11. Vision & mission (`vision`)
1. **Name and word:** Vision & mission, `vision`.
2. **What the visitor sees:** District Vision and Threefold Mission paragraphs in the About story section.
3. **Type:** One.
4. **Fields:** `visionTitle` (short text, required, max 60); `visionStatement` (long text, required, max 400); `missionTitle` (short text, required, max 60); `missionStatement` (long text, required, max 500).
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Require non-empty statements within length limits.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `vision.view`, `vision.edit`.

### 12. Core values (`values`)
1. **Name and word:** Core values, `values`.
2. **What the visitor sees:** Discipline, Strength, and Unity pillar cards on About.
3. **Type:** One.
4. **Fields:** Three items (`discipline`, `strength`, `unity`), each with `title` (short text, required, max 30) and `subtitle` (short text, required, max 50).
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty titles or subtitles.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `values.view`, `values.edit`.

### 13. Governance pathway (`pathway`)
1. **Name and word:** Governance pathway, `pathway`.
2. **What the visitor sees:** The 4-step Governance Pathway cards on About (`SDWA → WAO → WAI → IWUF / MYAS`).
3. **Type:** Many.
4. **Fields:** `stage` (short text, required, max 6, e.g., `"01"`); `abbr` (short text, required, max 20); `title` (short text, required, max 80); `description` (long text, required, max 300).
5. **The list screen:** Columns: Stage, Abbr, Title, Shown/Hidden. 20 per page.
6. **Order:** By `stage` / `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty `stage`, `abbr`, `title`, or `description`.
9. **Hide/Show and Delete:** Starts shown; Delete confirms before removing. If empty, section shows `"No governance steps published."`
10. **Permissions:** `pathway.view`, `pathway.create`, `pathway.edit`, `pathway.hide`, `pathway.delete`.

### 14. Members & office-bearers (`members`)
1. **Name and word:** Members & office-bearers, `members`.
2. **What the visitor sees:** About page Executive Committee hierarchical tree (`category = "Executive"`) and Verified Coaches & Referees (`category = "Technical"`).
3. **Type:** Many.
4. **Fields:** `category` (pick `"Executive"` or `"Technical"`, required); `role` (short text, required, max 80); `name` (short text, required, max 80); `verified` (yes or no, required); `reportsTo` (short text, optional, max 80); `note` (long text, optional, max 300); `club` (short text, optional, max 80); `location` (short text, optional, max 100); `phone` (short text, optional, max 30); `email` (short text, optional, max 100); `highlight` (long text, optional, max 320); `image` (image, optional).
5. **The list screen:** Columns: Name, Role, Category, Verified, Shown/Hidden. Filter by `Executive` / `Technical`. Search by name. 20 per page.
6. **Order:** By `order` ascending (hierarchical tree maps Executive roles by ID/designation).
7. **Uploads:** Optional 1 Cloudinary portrait per member (`WebP`/`JPG`/`PNG`, max `3 MB`, alt text = member name).
8. **Checks when saving:** Require `category`, `role`, `name`; validate `email` format if provided.
9. **Hide/Show and Delete:** New unverified roster entries may start hidden until confirmed; Delete asks `"Delete this member record?"` If empty, empty state message appears.
10. **Permissions:** `members.view`, `members.create`, `members.edit`, `members.hide`, `members.delete`.

### 15. Dojo localities (`localities`)
1. **Name and word:** Dojo localities, `localities`.
2. **What the visitor sees:** Block filter tabs on Dojos (`Rourkela`, `Rajgangpur`, `Panposh`, `Talasara`) and block options in the Contact enquiry dropdown.
3. **Type:** Many.
4. **Fields:** `id` (short text slug, required, max 30); `label` (short text, required, max 50); `dojoBlock` (short text, optional, max 40); `isDojoFilter` (yes or no, required).
5. **The list screen:** Columns: Label, Dojo Filter?, Shown/Hidden. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty `label` or duplicate `id`.
9. **Hide/Show and Delete:** Starts shown; Delete checks if `dojos` still reference that block and warns `"Dojos exist in this block — reassign them first."`
10. **Permissions:** `localities.view`, `localities.create`, `localities.edit`, `localities.hide`, `localities.delete`.

### 16. Dojos & block hubs (`dojos`)
1. **Name and word:** Dojos & block hubs, `dojos`.
2. **What the visitor sees:** Dojo cards on the Dojos page and Dojo Quick-Links on Home.
3. **Type:** Many.
4. **Fields:** `name` (short text, required, max 80); `block` (pick from `localities`, required); `subArea` (short text, required, max 80); `branches` (list of short text, optional); `coach` (short text, required, max 80); `coachCredential` (short text, required, max 120); `phone` (short text, optional, max 30); `email` (short text, optional, max 100); `disciplines` (list of short text, required); `schedule` (short text, required, max 100); `verified` (yes or no, required); `description` (long text, required, max 400); `image` (image, required); `mapUrl` (link, optional, must start with `https://`); `coordinates` (lat/lng numbers, optional).
5. **The list screen:** Columns: Name, Block, Coach, Verified, Shown/Hidden. Filter by block. Search by name/coach. 20 per page.
6. **Order:** By `order` ascending (first N appear in Home preview).
7. **Uploads:** 1 Cloudinary photo per dojo (`WebP`/`JPG`/`PNG`, max `5 MB`, alt text = `<name> training centre`).
8. **Checks when saving:** Require `name`, `block`, `coach`, `description`, valid `https://` `mapUrl` if entered, and valid `email` if entered.
9. **Hide/Show and Delete:** Starts shown (or hidden while `[VERIFY]`); Delete confirms `"Delete this dojo?"` If list is empty, show `"No training centres available."`
10. **Permissions:** `dojos.view`, `dojos.create`, `dojos.edit`, `dojos.hide`, `dojos.delete`.

### 17. Dojo page notes (`dojonotes`)
1. **Name and word:** Dojo page notes, `dojonotes`.
2. **What the visitor sees:** SAI SAG Archery-only clarification card and Club Affiliation Checklist card at the bottom of Dojos.
3. **Type:** One.
4. **Fields:** `saiSagTitle`, `saiSagPrefix`, `saiSagEmphasis`, `saiSagSuffix`, `checklistTitle`, `checklistBadgeLabel`, `checklistBody`, `checklistCtaLabel`.
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty titles or body text.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `dojonotes.view`, `dojonotes.edit`.

### 18. Events & trials (`events`)
1. **Name and word:** Events & trials, `events`.
2. **What the visitor sees:** Featured District Selection Trials banner, Key Championship Milestones grid, Events Calendar dots/cards, and featured ticker entries.
3. **Type:** Many.
4. **Fields:** `category` (pick from `eventcategories`, required); `tag` (short text, required, max 50); `date` (short text, required, max 40); `dateISO` (date `YYYY-MM-DD`, optional); `title` (short text, required, max 120); `location` (short text, required, max 120); `summary` (long text, required, max 450); `highlight` (short text, required, max 160); `image` (image, required); `verified` (yes or no, required); `isFeatured` (yes or no, optional); optional featured banner fields (`kicker`, `yearBadge`, `seasonLabel`, `noticeBadgeLabel`, `scheduleSummary`, `ctaTitle`, `ctaDescription`, `ctaLabel`, `secondaryCtaLabel`).
5. **The list screen:** Columns: Title, Category, Date, Featured, Shown/Hidden. Filter by category. Search by title/location. 20 per page.
6. **Order:** Featured event first, milestones ordered by `dateISO` / `order` newest first.
7. **Uploads:** 1 Cloudinary photo per event (`WebP`/`JPG`/`PNG`, max `5 MB`, alt text = event title).
8. **Checks when saving:** Require `title`, `category`, `location`, `summary`, valid `YYYY-MM-DD` date if `dateISO` provided.
9. **Hide/Show and Delete:** Starts shown when circular is confirmed (hidden if draft); Delete warns if `subevents` link to `eventId`. If empty, show `"No events scheduled."`
10. **Permissions:** `events.view`, `events.create`, `events.edit`, `events.hide`, `events.delete`.

### 19. Event categories (`eventcategories`)
1. **Name and word:** Event categories, `eventcategories`.
2. **What the visitor sees:** Filter pills above Key Championship Milestones on Events.
3. **Type:** Many.
4. **Fields:** `id` (short text slug, required, max 40); `label` (short text, required, max 50).
5. **The list screen:** Columns: Label, Slug, Shown/Hidden. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty or duplicate label/slug.
9. **Hide/Show and Delete:** Starts shown; categories with zero visible events hide automatically on visitor UI. Delete warns if linked events exist.
10. **Permissions:** `eventcategories.view`, `eventcategories.create`, `eventcategories.edit`, `eventcategories.hide`, `eventcategories.delete`.

### 20. Trial sub-events & docs (`subevents`)
1. **Name and word:** Trial sub-events & docs, `subevents`.
2. **What the visitor sees:** The 3 tabs inside Trial Sub-Events & Documentation on Events (Taolu groups, Sanda weight divisions, Mandatory documents).
3. **Type:** Many.
4. **Fields:** `subType` (pick `"taolu" | "sanda" | "doc"`, required); `eventId` (pick from `events`, required); for `taolu`: `category`, `events` (list), `notes`; for `sanda`: `division`, `weights`, `gear`; for `doc`: `title`, `detail`, `mandatory` (yes or no).
5. **The list screen:** Columns: Title/Division/Category, Type, Parent Event, Shown/Hidden. Filter by `subType`. 20 per page.
6. **Order:** By `order` ascending within each tab.
7. **Uploads:** None.
8. **Checks when saving:** Require valid `eventId` and non-empty fields for the selected `subType`.
9. **Hide/Show and Delete:** Starts shown; Delete confirms `"Delete this sub-event entry?"` Empty tab shows `"No items configured."`
10. **Permissions:** `subevents.view`, `subevents.create`, `subevents.edit`, `subevents.hide`, `subevents.delete`.

### 21. Gallery albums & photos (`photos`)
1. **Name and word:** Gallery albums & photos, `photos`.
2. **What the visitor sees:** Championship photo albums and enlarged lightbox photos on Gallery.
3. **Type:** Many.
4. **Fields:** `category` (pick from `gallerycategories`, required); `title` (short text, required, max 100); `subtitle` (short text, required, max 100); `location` (short text, required, max 80); `year` (short text, required, max 20); `cover` (image, required); `description` (long text, required, max 350); `photos` (list of `{ id, src, caption, credit, date, isHidden }`).
5. **The list screen:** Columns: Album Title, Category, Year, Photo Count, Shown/Hidden. Filter by category. Search by title. 20 per page.
6. **Order:** By `order` ascending (`year` newest first).
7. **Uploads:** Cloudinary images (`JPG`/`PNG`/`WebP`, max `5 MB` per photo, up to 30 photos per album, required `caption` alt text max 160 chars).
8. **Checks when saving:** Require album title, category, cover image, and caption for every photo.
9. **Hide/Show and Delete:** New album can start hidden until all captions are added; Delete asks `"Delete this album and its photos?"` If empty, show `"No photo albums published yet."`
10. **Permissions:** `photos.view`, `photos.create`, `photos.edit`, `photos.hide`, `photos.delete`.

### 22. Gallery videos (`videos`)
1. **Name and word:** Gallery videos, `videos`.
2. **What the visitor sees:** Video Highlights grid and preview modal under the Video Gallery tab on Gallery.
3. **Type:** Many.
4. **Fields:** `title` (short text, required, max 120); `category` (pick from `gallerycategories`, required); `duration` (short text, required, max 15, e.g., `"02:18"`); `date` (short text, required, max 25); `thumbnail` (image, required); `videoUrl` (link, required, `https://...` — **?** video hosting/storage method TBD in group); `description` (long text, required, max 350); `verified` (yes or no, required).
5. **The list screen:** Columns: Title, Category, Duration, Date, Shown/Hidden. Filter by category. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** 1 Cloudinary thumbnail (`WebP`/`JPG`/`PNG`, max `3 MB`, alt text = video title). Video storage/upload format marked **`?`** per Section 4.
8. **Checks when saving:** `videoUrl` must start with `https://`; require `title` and `thumbnail`.
9. **Hide/Show and Delete:** Starts hidden until video URL is verified; Delete confirms `"Delete this video highlight?"` If empty, show `"No videos published yet."`
10. **Permissions:** `videos.view`, `videos.create`, `videos.edit`, `videos.hide`, `videos.delete`.

### 23. Gallery categories (`gallerycategories`)
1. **Name and word:** Gallery categories, `gallerycategories`.
2. **What the visitor sees:** Filter pills on Photo Albums and Video Gallery tabs.
3. **Type:** Many.
4. **Fields:** `id` (short text slug, required, max 40); `label` (short text, required, max 50).
5. **The list screen:** Columns: Label, Slug, Shown/Hidden. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty or duplicate labels.
9. **Hide/Show and Delete:** Starts shown; Delete warns if albums/videos use it.
10. **Permissions:** `gallerycategories.view`, `gallerycategories.create`, `gallerycategories.edit`, `gallerycategories.hide`, `gallerycategories.delete`.

### 24. Achievements (`achievements`)
1. **Name and word:** Achievements, `achievements`.
2. **What the visitor sees:** Athlete medal cards on Achievements (and drives auto-calculated medal tallies and Home medal summary stats).
3. **Type:** Many.
4. **Fields:** `athlete` (short text, required, max 80); `medal` (pick `"Gold" | "Silver" | "Bronze" | "Pioneer"`, required); `event` (short text, required, max 120); `discipline` (short text, required, max 100); `year` (short text, required, max 25); `category` (pick from `achievementcategories`, required); `tier` (pick `"International" | "National" | "State"`, required); `centre` (short text, required, max 100); `club` (short text, required, max 100); `coach` (short text, required, max 80); `details` (long text, required, max 450); `image` (image, required).
5. **The list screen:** Columns: Athlete, Medal, Tier, Event, Year, Shown/Hidden. Filter by tier/category. Search by athlete/event. 20 per page.
6. **Order:** Newest year first (`order` adjustable).
7. **Uploads:** 1 Cloudinary photo per achievement (`WebP`/`JPG`/`PNG`, max `5 MB`, alt text = athlete name).
8. **Checks when saving:** Reject empty athlete, medal, tier, or event; prevent deleting if selected as `spotlight.featuredAchievementId`.
9. **Hide/Show and Delete:** Starts shown once verified; Delete asks `"Delete this achievement record?"` If empty, show `"No achievement records yet."`
10. **Permissions:** `achievements.view`, `achievements.create`, `achievements.edit`, `achievements.hide`, `achievements.delete`.

### 25. Achievement categories (`achievementcategories`)
1. **Name and word:** Achievement categories, `achievementcategories`.
2. **What the visitor sees:** Competition-level filter tabs on Achievements.
3. **Type:** Many.
4. **Fields:** `id` (short text slug, required, max 40); `label` (short text, required, max 50).
5. **The list screen:** Columns: Label, Slug, Shown/Hidden. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty or duplicate names.
9. **Hide/Show and Delete:** Starts shown; zero-record tabs auto-hide on visitor page. Delete warns if linked records exist.
10. **Permissions:** `achievementcategories.view`, `achievementcategories.create`, `achievementcategories.edit`, `achievementcategories.hide`, `achievementcategories.delete`.

### 26. News & circulars (`news`)
1. **Name and word:** News & circulars, `news`.
2. **What the visitor sees:** News cards and article modal on News, Latest News row on Home, and ticker announcements.
3. **Type:** Many.
4. **Fields:** `date` (short text, required, max 25, e.g., `"02 Oct 2025"`); `category` (pick from `newscategories`, required); `tag` (short text, required, max 50); `title` (short text, required, max 140); `excerpt` (long text, required, max 260); `body` (list of paragraphs, required, max 4000 total); `sourceNote` (short text, required, max 140); `image` (image, required); `verified` (yes or no, required).
5. **The list screen:** Columns: Title, Category, Date, Verified, Shown/Hidden. Filter by category. Search by title. 20 per page.
6. **Order:** Newest first (`order` adjustable).
7. **Uploads:** 1 Cloudinary image per article (`WebP`/`JPG`/`PNG`, max `5 MB`, alt text = article title).
8. **Checks when saving:** Title (max 140), excerpt (max 260), body, and image cannot be empty.
9. **Hide/Show and Delete:** Starts hidden when drafted (or shown immediately if published directly); Delete asks `"Delete this news article?"` If empty, show `"No circulars or news items yet."`
10. **Permissions:** `news.view`, `news.create`, `news.edit`, `news.hide`, `news.delete`.

### 27. News categories (`newscategories`)
1. **Name and word:** News categories, `newscategories`.
2. **What the visitor sees:** Category filter pills on News.
3. **Type:** Many.
4. **Fields:** `id` (short text slug, required, max 40); `label` (short text, required, max 50).
5. **The list screen:** Columns: Label, Slug, Shown/Hidden. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty or duplicate labels.
9. **Hide/Show and Delete:** Starts shown; Delete warns if linked articles exist.
10. **Permissions:** `newscategories.view`, `newscategories.create`, `newscategories.edit`, `newscategories.hide`, `newscategories.delete`.

### 28. FAQs (`faqs`)
1. **Name and word:** FAQs, `faqs`.
2. **What the visitor sees:** Accordion questions and answers on the FAQs page.
3. **Type:** Many.
4. **Fields:** `category` (short text, required, max 40); `question` (short text, required, max 160); `answer` (long text, required, max 1000); `hasVerifyNote` (yes or no, optional); `order` (number, optional, 1–999).
5. **The list screen:** Columns: Question, Category, Order, Shown/Hidden. Search by question. 20 per page.
6. **Order:** By `order` ascending (ties broken by older record first).
7. **Uploads:** None.
8. **Checks when saving:** Question and Answer cannot be empty; question over 160 chars shows `"Question is too long (max 160 characters)."`
9. **Hide/Show and Delete:** Starts shown once written; Delete confirms `"Delete this FAQ? This can't be undone."` If empty, show `"No questions yet."`
10. **Permissions:** `faqs.view`, `faqs.create`, `faqs.edit`, `faqs.hide`, `faqs.delete`.

### 29. Contact details (`contact`)
1. **Name and word:** Contact details, `contact`.
2. **What the visitor sees:** District Secretariat box, WAO State Office card, Rourkela Club Desks, enquiry form header, and the WAO office line in the global Footer (stored once here and read by Footer).
3. **Type:** One.
4. **Fields:** `secretariatTitle`, `secretariatLocation`, `secretariatAddressStatus`, `primaryTrialsVenue`, `secretariatPhoneStatus`, `secretariatEmailStatus`, `secretariatVerified` (yes or no), `waoTitle`, `waoSubtitle`, `waoAddress`, `waoPhones` (list of `{ display, tel }`), `waoEmail`, `waoWebsiteUrl` (`https://`), `waoWebsiteLabel`, `clubDesksHeading`, `clubDesks` (list), `formTitle`, `formSubtitle`, `enquiryRecipientEmail`, `enquiryBackupEmail`.
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Validate email fields and `https://` for `waoWebsiteUrl`.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `contact.view`, `contact.edit`.

### 30. District location map (`map`)
1. **Name and word:** District location map, `map`.
2. **What the visitor sees:** Sundargarh District Map Pin card and 4 block pins at the bottom of Contact.
3. **Type:** One.
4. **Fields:** `title`, `primaryVenueSummary`, `latitude`, `longitude`, `googleMapsUrl` (`https://`), `ctaLabel`, `pins` (list of `{ id, title, description, isPrimary }`).
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** `googleMapsUrl` must start with `https://`; require non-empty `title` and coordinates.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `map.view`, `map.edit`.

### 31. Enquiry topics (`topics`)
1. **Name and word:** Enquiry topics, `topics`.
2. **What the visitor sees:** Options inside the Enquiry Topic dropdown on Contact (and `?topic=` deep-link matching).
3. **Type:** Many.
4. **Fields:** `id` (short text, required, max 30); `slug` (short text, optional, max 30); `label` (short text, required, max 80).
5. **The list screen:** Columns: Label, Slug, Shown/Hidden. 20 per page.
6. **Order:** By `order` ascending.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty `label` or duplicate `id`.
9. **Hide/Show and Delete:** Starts shown; Delete confirms before removing.
10. **Permissions:** `topics.view`, `topics.create`, `topics.edit`, `topics.hide`, `topics.delete`.

### 32. Footer copy & notes (`footer`)
1. **Name and word:** Footer copy & notes, `footer`.
2. **What the visitor sees:** Footer description, motto, headings, governance note, affiliations strip, and disclaimer (while WAO address/phone/email are read from `contact`).
3. **Type:** One.
4. **Fields:** `brandTitle`, `brandSubtitle`, `brandEmblemAlt`, `description` (max 320), `motto`, `exploreHeading`, `governanceHeading`, `secretariatTitle`, `secretariatNote`, `waoOfficeLabel`, `affiliationsLine`, `locationLine`, `disclaimerText`.
5. **The list screen:** Not needed.
6. **Order:** Not needed.
7. **Uploads:** None.
8. **Checks when saving:** Reject empty required copy fields.
9. **Hide/Show and Delete:** Not needed.
10. **Permissions:** `footer.view`, `footer.edit`.

---

## Part C. Messages from visitors

- **Form page & fixed fields:** Located on `/contact` (`src/pages/ContactPage.tsx`). Fields:
  - `name` (Full Name, required, max 120 chars)
  - `phone` (Phone / WhatsApp, optional, max 40 chars)
  - `email` (Email Address, optional, max 160 chars, validated format if provided)
  - `block` (Sundargarh Block, required, max 80 chars, picked from `localities`)
  - `topic` (Enquiry Topic, required, max 160 chars, picked from `topics`)
  - `message` (Message, required, max 3000 chars)
- **What the visitor sees after Send / on Failure:**
  - Sending disables the Submit button (`Sending Enquiry...`) and posts to `POST /api/messages`.
  - On success (`201`): displays an "Enquiry Submitted" confirmation card with the saved MongoDB reference ID, summary of submitted details, and an optional `Send via Email Client` (`mailto:`) link.
  - On failure (`400` / `429` / network error): keeps the visitor's typed text in the form and shows a clear inline error alert (`role="alert"`).
- **Spam & rate limits:** `POST /api/messages` enforces `express-rate-limit` (maximum `15` submissions per IP per `15`-minute window) plus strict server-side required checks and field max-length truncation/rejection.
- **Inbox screen:** Columns: Date, Sender Name, Block, Topic, Contact (Phone/Email), Message Preview. Clicking opens the full message detail; Delete confirms `"Delete this visitor enquiry?"` before removing.
- **Permissions:** `messages.view` and `messages.delete` only. Visitor messages cannot be created or edited by admins (`messages.create` and `messages.edit` do not exist).

---

## Part D. Platform admin

- **Admin accounts:**
  - The initial Platform Admin account is created once directly on the server via `npm run create-admin` (`server/scripts/createPlatformAdmin.js`), with no public sign-up route.
  - From the admin panel's **Users** screen, additional admin/staff accounts are created with `fullName`, `email`, initial temporary `password` (minimum `12` characters, hashed with `bcryptjs` cost `12`), `role`, and `isActive`.
  - Accounts can be edited (name, email, role), turned off/on (`users.hide` / `isActive`), deleted (`users.delete`), or given a new password by an authorized user—except **nobody other than a Platform Admin can edit, turn off, reset the password of, or delete a Platform Admin account**.
- **Settings only the platform admin changes (`look`, `navbar.edit`, `homedisplay`):**
  - `look.view`, `look.edit`: Official SDWA emblem (`emblem.png`), dark/light palette tokens, typography (`Manrope`), and layout styling.
  - `navbar.edit`: Renaming top-level route labels in the navigation bar (route paths stay locked).
  - `homedisplay.view`, `homedisplay.edit`: How many News, Dojo, Gallery, and Testimonial preview cards appear on Home.
- **Only the platform admin:** Holds all permissions (including `look.*` and `navbar.edit`), cannot have their account disabled/deleted/demoted by non-Platform-Admin users, and cannot deactivate or remove their own Platform Admin role if they are the last active Platform Admin.

---

## Part E. Users, roles and permissions

- **Roles list (`roles.view`):** Displays every role name, slug, description, system/custom badge, permission count, and number of assigned users.
- **Create or edit a role (`roles.create`, `roles.edit`, `roles.delete`):**
  - Fields: `name` (required), `slug` (auto-generated/normalized), `description` (optional), and `permissions` matrix grouping every Part A screen as a row with checkboxes for its valid actions (`view`, `create`, `edit`, `hide`, `delete`).
  - System roles' core definitions remain protected; custom roles (`isSystemRole: false`) can be edited or deleted only when zero users are assigned to them.
- **Users list (`users.view`):** Shows every user's full name, email, assigned role(s), and Active/Off status.
- **Create or edit a user (`users.create`, `users.edit`):** Fields: `fullName`, `email`, `password` (on create, or optional reset on edit, min 12 chars), `role` selection, and `isActive`.
- **Turning a user off (`users.hide`):** Toggles `isActive` (`true`/`false`). Inactive users cannot log in and receive `403` on `/api/auth/me` or any protected endpoint, while their account and audit trail remain intact without deleting data.
- **Permission words (`users`, `roles`):**
  - `users.view`, `users.create`, `users.edit`, `users.hide`, `users.delete` — separates viewing the staff roster from creating accounts, changing roles/resets, toggling active status (`hide`), and permanent deletion.
  - `roles.view`, `roles.create`, `roles.edit`, `roles.delete` — separates viewing role definitions from creating, editing, or removing custom roles (`roles.hide` is omitted because roles are either assigned or deleted once unused).
- **Safety limits:**
  1. **Platform Admin account protection:** Checked both in the UI (action buttons hidden/disabled on Platform Admin rows for non-Platform-Admins and on the user's own active session) **and** strictly enforced on the backend (`server/src/routes/admin.js`): non-Platform-Admins receive `403` if targeting a Platform Admin or assigning `platform-admin`, and self-deactivation, self-demotion, self-deletion, or removing the last active Platform Admin returns `400`. Non-Platform-Admins also cannot grant any role permissions they do not hold themselves.
  2. **Unauthorized screen or direct URL access:** In the UI, `AdminPage` hides menu tabs/buttons the user lacks `.view`/action permissions for, and `ProtectedRoute` redirects unauthenticated visitors to `/login` and shows an "Access Restricted" screen if a user navigates directly to a route lacking the required permission. On the server, every API route runs `requireAuth` (verifying the HttpOnly JWT cookie and active MongoDB user/role) followed by `requirePermission('<word>.<action>')`, returning `401`/`403` regardless of frontend state.

---

## Part F. My account

- **Login:** Email + Password fields on `/login`. Rate-limited at `10` failed attempts per IP per `15` minutes (`429 Too Many Requests`), returning a generic `"Invalid email or password"` error without leaking whether an email exists.
- **Logout:** `POST /api/auth/logout` clears the `sdwa_auth` HttpOnly cookie and clears client auth state. If the user forgets to log out, the signed JWT and cookie automatically expire after `JWT_EXPIRES_IN` (default `7d`).
- **Change my own password:** Available inside `/admin` under **My Account** (`POST /api/auth/change-password`), requiring the user's current password, a new password of at least `12` characters (different from current password), and confirmation match.
- **Forgot password:** There is no self-service password-reset email flow; the user contacts the Platform Admin (or an authorized user manager with `users.edit`), who sets a new temporary password for them and instructs them to change it after login.
- **After login:** Redirects to `/admin`. The navigation tabs and workspace cards display only screens for which the user holds `.view` (or module permissions), and action buttons appear only for granted actions.

---

## Part G. Questions

1. **Can an admin create another admin, or can only the platform admin do that? Why?**  
   Association Admins can create coordinator/custom-role users (and other Association Admins if granted `users.create`), but **only the Platform Admin** can create or modify another Platform Admin account. This prevents privilege escalation into site-wide `look` and `navbar` settings.
2. **Can a person give a role a permission they don't have themselves? What could go wrong if they can?**  
   No—a user must never be allowed to grant a role any permission they do not hold themselves. Otherwise, an Association Admin or sub-admin could create a custom role containing `look.edit`, `navbar.edit`, or `users.delete`, assign it to themselves or a colluding account, and bypass RBAC restrictions.
3. **An admin deletes a role while 3 people still have it. What should happen to those 3 people?**  
   The system should **refuse to delete the role** while any user is still assigned to it (returning `"Reassign users from this role before deleting it"`), rather than leaving 3 accounts broken with no role or silently switching them to a different role.
4. **Your association wants a media volunteer who only adds and changes photos. Write the exact permissions their role gets, using the words from your Part A.**  
   `photos.view`, `photos.create`, `photos.edit` (and `gallerycategories.view` read-only so they can pick a category when creating or editing an album).
5. **Should the admin panel keep a list of who changed what, and when? Yes or no, and why?**  
   Yes—a lightweight append-only audit log (`who`, `screen/resource`, `action`, `timestamp`) helps diagnose accidental edits or unauthorized changes across district coordinators and strengthens governance accountability. *(Not added to Parts A–F, pending team decision in the meeting.)*

### Items marked `?`
- **`videos` (`Part B #22`):** Exact video hosting/upload provider (YouTube unlisted links vs. Cloudinary video vs. another host) is marked `?` pending group decision.
- **Official District Secretariat & Office-Bearer details (`contact`, `members`):** Currently marked `[VERIFY]` in the SDWA data until gazetted by WAO Bhubaneswar.
