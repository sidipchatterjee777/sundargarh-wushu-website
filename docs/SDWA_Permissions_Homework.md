# SDWA Bootcamp 2026 — RBAC Permissions Homework

**Organization:** Sundargarh District Wushu Association (SDWA)  
**Architecture:** `page.action` Role-Based Access Control (RBAC)  
**Codebase Mapping:** `src/data/sdwaData.ts`, `src/router.tsx`, `src/components/Layout.tsx`, and `src/pages/*.tsx`

---

## 1. Permission Model Legend

- **`One` (single content blocks):** `view`, `edit`
- **`Many` (lists, cards, taxonomies, dropdowns):** `view`, `create`, `edit`, `hide` (soft-hide via `isHidden`), `delete`
- **`Sent by visitors` (inbound contact form submissions):** `view`, `delete`
- **`Derived View` (auto-calculated from `Many` records):** `view` only (`calendar.view`, auto-calculated medal tallies)
- **`Settings` / `Navbar` (platform look, theme, emblem, routes):** **Platform Admin only** (`look.edit`, `navbar.view` read-only for association admins)

---

## 2. Complete 1-to-1 SDWA Permissions Table

| Page or section | One or Many | Permissions | Association admin gets it? | Why |
| --- | --- | --- | --- | --- |
| **Navbar & Routes (`NAV_ITEMS` in `src/router.tsx`)** | Settings | `navbar.view` (read-only) / `navbar.edit` (Platform Admin) | **View only** (Edit locked to Platform Admin) | Route paths, page titles, and top-level navigation labels are structural app config; letting association editors rename or remove routes risks breaking deep links and site navigation. |
| **Look, Theme & Emblem (`src/App.tsx`, `src/index.css`, `emblem.png`)** | Settings | `look.view`, `look.edit` | **No** (Platform Admin only) | Protects SDWA's official emblem, dark/light theme tokens, and design system consistency across deployments. |
| **Topbar Copy & CTAs (`TOPBAR_INFO`)** | One | `topbar.view`, `topbar.edit` | **Yes** | Association admin can update the district label, subtitle, share metadata, and primary CTA wording without touching route structure. |
| **Upper Navbar News Ticker (`NEWS_TICKER_CONFIG`)** | One | `ticker.view`, `ticker.edit` | **Yes** | Lets Association admin toggle the ticker strip, change its badge label, and add urgent extra announcements alongside auto-pulled news and featured events. |
| **Footer Copy & Secretariat Note (`FOOTER_INFO`)** | One | `footer.view`, `footer.edit` | **Yes** | Association admin updates official district secretariat confirmation notes, WAO office text, affiliations strip, and motto as office-bearer details are gazetted. |
| **Home Display Settings (`HOME_DISPLAY_SETTINGS`)** | One | `homedisplay.view`, `homedisplay.edit` | **Yes** | Lets Association admin tune how many News, Dojo, Gallery, and Testimonial preview cards appear on the Home page without editing React code. |
| **Home Hero Banner (`HERO_BANNER`)** | One | `hero.view`, `hero.edit` | **Yes** | Association admin updates headline, gold accent, tagline, hero image, and primary/secondary CTA labels for major seasonal campaigns. |
| **Home Disciplines Overview (`HOME_DISCIPLINES`)** | One | `disciplines.view`, `disciplines.edit` | **Yes** | Allows updates to Taolu and Sanda introductory copy and linked rules/trials buttons. |
| **Achievement Spotlight (`ACHIEVEMENT_SPOTLIGHT`)** | One | `spotlight.view`, `spotlight.edit` | **Yes** | Association admin selects which verified achievement record is highlighted on Home & Achievements and updates editorial spotlight copy (medal counts remain auto-calculated). |
| **Affiliations (`AFFILIATIONS`)** | Many | `affiliations.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Manages official parent/Olympic bodies (WAO, WAI, OOA) and supports soft-hiding pending renewals. |
| **Corporate & State Partners (`CORPORATE_PARTNERS`)** | Many | `partners.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Manages sponsor/CSR partner cards (OMC, Sports Odisha, SAIL RSP) as sponsorship cycles start or expire. |
| **Testimonials (`TESTIMONIALS`)** | Many | `testimonials.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Curates athlete, parent, and coach quotes on Home and About, with `[VERIFY]` flags and `isHidden` controls before public release. |
| **About Intro & Story (`ABOUT_INTRO`)** | One | `aboutintro.view`, `aboutintro.edit` | **Yes** | Association admin maintains SDWA's district story, backdrop, and section headers including the `[VERIFY]` office-bearer notice. |
| **Vision & Mission (`VISION_MISSION`)** | One | `vision.view`, `vision.edit` | **Yes** | Single editorial block defining SDWA's district vision and threefold mission statement. |
| **Core Values (`CORE_VALUES`)** | One | `values.view`, `values.edit` | **Yes** | Single block of SDWA's three core pillars: Discipline, Strength, and Unity. |
| **Governance Pathway (`GOVERNANCE_PATHWAY`)** | Many | `pathway.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Ordered stages (`SDWA → WAO → WAI → IWUF / MYAS`) explaining the official athlete qualification ladder. |
| **Members: Executive & Technical (`MEMBERS`)** | Many | `members.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Unified `MemberItem` directory (`category: "Executive" \| "Technical"`, `reportsTo`) driving the leadership org hierarchy and coaches/referees roster. |
| **Dojo Localities / Blocks (`DOJO_LOCALITIES`)** | Many | `localities.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Shared block/locality taxonomy (`Rourkela`, `Rajgangpur`, `Panposh`, `Talasara`) powering both `DojosPage` filter pills and `ContactPage` block dropdown options. |
| **Dojos & Block Hubs (`DOJOS`)** | Many | `dojos.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Manages affiliated Rourkela clubs and block training hubs (including optional `mapUrl` and `coordinates`), with `isHidden` for inactive/seasonal centres. |
| **Dojo Editorial Notes (`DOJO_PAGE_NOTES`)** | One | `dojonotes.view`, `dojonotes.edit` | **Yes** | Maintains the SAI SAG Archery-only clarification and Club Affiliation Checklist notice. |
| **Events & Selection Trials (`EVENTS`)** | Many | `events.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Unified `EventItem` list covering the featured 2027 District Selection Trials (`isFeatured: true`), `dateISO`, `category`, and championship milestones. |
| **Event Categories (`EVENT_CATEGORIES`)** | Many | `eventcategories.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Editable taxonomy (`District Trials`, `State Championship`, `National Pathway`, `Coaching Camp`) for filtering event milestones. |
| **Trial Sub-Events & Docs (`TAOLU_EVENTS`, `SANDA_WEIGHT_CLASSES`, `TRIAL_DOCUMENTS`)** | Many | `subevents.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Linked to parent trial event via `eventId` so technical coordinators can update weight classes, Taolu routines, or mandatory documents per circular. |
| **Events Calendar (`EventsPage` Calendar Grid)** | Derived View | `calendar.view` | **Yes (read-only)** | Automatically highlights dates from visible `EVENTS` (`dateISO`); no separate create/edit/delete permissions needed so dates never drift out of sync. |
| **Gallery Albums & Photos (`GALLERY_ALBUMS`, `GalleryPhoto`)** | Many | `photos.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Manages championship photo albums (`category`) and individual photos inside each album, with `isHidden` for draft curation. |
| **Gallery Videos (`GALLERY_VIDEOS`)** | Many | `videos.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Manages competition reels and training highlight videos shown under the Video Gallery switcher tab. |
| **Gallery Categories (`GALLERY_CATEGORIES`)** | Many | `gallerycategories.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Editable filter categories (`National Games`, `State Championships`, `Coaching Camps`) shared across Photo Albums and Video Gallery. |
| **Achievements (`ACHIEVEMENTS`)** | Many | `achievements.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Single source of truth (`tier`, `centre`, `medal`) driving Home medal counters, Achievements Tier Medal Tally, and auto-hidden 0-medal tiers. |
| **Achievement Categories (`ACHIEVEMENT_CATEGORIES`)** | Many | `achievementcategories.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Controls competition-level filter tabs (`National Games`, `Nationals`, `State & District`); tabs with zero visible records auto-hide in the UI. |
| **News & Circulars (`NEWS_ARTICLES`)** | Many | `news.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Publishes results, championship notices, and WAO circulars; automatically feeds the Home latest news row and upper navbar ticker. |
| **News Categories (`NEWS_CATEGORIES`)** | Many | `newscategories.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Editable filter taxonomy for the Newsroom (`Medals & Results`, `Championships`, `Official Circulars`). |
| **FAQs (`FAQS`)** | Many | `faqs.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Updates athlete/parent guidance on Taolu vs. Sanda, age brackets, documents, and governance verification. |
| **Contact Details (`CONTACT_DETAILS`)** | One | `contact.view`, `contact.edit` | **Yes** | Updates secretariat address/phone/email once verified, WAO State Office references, and club desk contacts. |
| **District Location Map (`LOCATION_MAP`)** | One | `map.view`, `map.edit` | **Yes** | Updates primary trial venue coordinates (`22.2492° N, 84.8536° E`), Google Maps URL, and block pins. |
| **Enquiry Topics (`ENQUIRY_TOPICS`)** | Many | `topics.view`, `create`, `edit`, `hide`, `delete` | **Yes** | Controls the `<select>` enquiry topics on the Contact page and deep-link `?topic=` slugs (`dojo`, `trials`, `media`). |
| **Visitor Contact Messages (`ContactMessage`)** | Sent by visitors | `messages.view`, `messages.delete` | **Yes** | Inbound enquiries cannot be forged or edited by admins (`create`/`edit` excluded); admins only read (`view`) and clear spam/resolved (`delete`) submissions. |
| **Users (`User`)** | Account | `users.view`, `create`, `edit`, `hide`, `delete` | **Yes (guarded)** | Manages staff/coordinator accounts (`users.hide` turns accounts off/on without deleting); Platform Admin accounts remain protected from non-Platform-Admin changes. |
| **Roles (`Role`)** | Account | `roles.view`, `create`, `edit`, `delete` | **Yes (guarded)** | Views and manages custom RBAC roles; users cannot grant permissions they do not hold themselves (`look.*` & `navbar.edit` remain Platform Admin only). |

---

## 3. Three Role-Splitting Examples (Bootcamp 2026 RBAC)

Using `page.action` granularity, the **Association Admin** does not have to share full privileges with every volunteer or official. Below are three practical role splits for SDWA operations:

### Role 1: Technical & Trials Coordinator (Competition Committee)
**Who:** District Chief Referee / Head Coach (e.g., WAI National Referee or Selection Trial Convener).  
**Why this split:** Needs full authority over selection trial schedules, Taolu/Sanda rules, dojo rosters, and verified medal records, without access to visitor inbox messages, newsroom circulars, or site-wide shell copy.  
**Granted Permissions:**
- `events.view`, `events.create`, `events.edit`, `events.hide`
- `eventcategories.view`, `calendar.view`
- `subevents.view`, `subevents.create`, `subevents.edit`, `subevents.hide`, `subevents.delete`
- `dojos.view`, `dojos.edit`, `dojos.hide`
- `localities.view`
- `achievements.view`, `achievements.create`, `achievements.edit`, `achievements.hide`
- `faqs.view`, `faqs.edit` (to keep age-bracket and trial-document FAQs aligned with circulars)

### Role 2: Media, News & Gallery Editor (Publicity Volunteer)
**Who:** District Media Secretary or Youth Sports Photographer.  
**Why this split:** Publishes tournament stories, WAO circulars, championship photo albums, video highlights, and testimonials, and adjusts the ticker and Home preview counts, without ability to modify governance members, trial weight classes, or delete inbound visitor messages.  
**Granted Permissions:**
- `news.view`, `news.create`, `news.edit`, `news.hide`
- `newscategories.view`
- `ticker.view`, `ticker.edit`
- `photos.view`, `photos.create`, `photos.edit`, `photos.hide`, `photos.delete`
- `videos.view`, `videos.create`, `videos.edit`, `videos.hide`, `videos.delete`
- `gallerycategories.view`
- `testimonials.view`, `testimonials.create`, `testimonials.edit`, `testimonials.hide`
- `spotlight.view`, `spotlight.edit`
- `homedisplay.view`, `homedisplay.edit`

### Role 3: Secretariat & Visitor Enquiry Desk (Front-Office Coordinator)
**Who:** Office Secretary handling parent admissions and block enquiries.  
**Why this split:** Reads and triages visitor contact submissions (`messages.view`, `messages.delete`), keeps contact desk info and enquiry topics current, and checks dojo/event details read-only—without modifying competition rules, achievements, or member governance rosters.  
**Granted Permissions:**
- `messages.view`, `messages.delete`
- `contact.view`, `contact.edit`
- `topics.view`, `topics.create`, `topics.edit`, `topics.hide`
- `map.view`, `map.edit`
- `dojos.view`, `events.view`, `calendar.view`, `members.view`, `faqs.view` (read-only reference while answering enquiries)
