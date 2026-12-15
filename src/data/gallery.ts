import type {
  GalleryAlbum,
  GalleryCategoryOption,
  GalleryPageCopy,
  GalleryVideo,
} from "../types/sdwa";
import { ASSETS } from "./assets";

export const GALLERY_CATEGORIES: GalleryCategoryOption[] = [
  { id: "national-games", label: "National Games" },
  { id: "state-championships", label: "State Championships" },
  { id: "coaching-camps", label: "Coaching Camps" },
];

export const GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: "national-games-2025",
    category: "National Games",
    title: "38th National Games · Dehradun 2025",
    subtitle: "National podium & Odisha squad",
    location: "Dehradun, Uttarakhand",
    year: "2025",
    cover: ASSETS.nationalGamesTeam,
    description:
      "Moments from the 38th National Games where Rourkela's Riya Thakur clinched Bronze in Women's Gunshu, putting Sundargarh District Wushu on the national podium.",
    photos: [
      {
        id: "ng-1",
        src: ASSETS.nationalGamesTeam,
        caption: "Odisha & Sundargarh Wushu contingent at the 38th National Games, Dehradun",
        credit: "38th National Games Squad",
        date: "Feb 2025",
      },
      {
        id: "ng-2",
        src: ASSETS.riyaMedal,
        caption: "Riya Thakur displaying her Women's Gunshu Bronze medal at the National Games",
        credit: "Original Power Club · Rourkela",
        date: "2025",
      },
      {
        id: "ng-3",
        src: ASSETS.wushuHero,
        caption: "Championship celebration following the Gunshu Taolu final",
        credit: "SDWA Archive",
        date: "2025",
      },
      {
        id: "ng-4",
        src: ASSETS.wushuAction,
        caption: "Airborne staff (Gunshu) form execution during competition warm-up",
        credit: "Taolu Showcase",
        date: "2025",
      },
    ],
  },
  {
    id: "state-championship-2024",
    category: "State Championships",
    title: "30th Odisha State Championship · Rourkela 2024",
    subtitle: "Home-turf state tournament",
    location: "Rourkela, Sundargarh",
    year: "2024",
    cover: ASSETS.stateTeam,
    description:
      "Hosted in Rourkela in July 2024, bringing districts across Odisha together for Junior & Senior state selections.",
    photos: [
      {
        id: "st-1",
        src: ASSETS.stateTeam,
        caption: "Sundargarh District contingent at the 30th Odisha State Wushu Championship",
        credit: "Rourkela Host Committee",
        date: "Jul 2024",
      },
      {
        id: "st-2",
        src: ASSETS.podiumTeam,
        caption: "Medalists on the state podium in Rourkela",
        credit: "WAO State Championship",
        date: "Jul 2024",
      },
      {
        id: "st-3",
        src: ASSETS.athleteMedalOne,
        caption: "Taolu medal presentation ceremony",
        credit: "SDWA Archive",
        date: "Jul 2024",
      },
      {
        id: "st-4",
        src: ASSETS.athleteMedalTwo,
        caption: "District medalists celebrating after finals",
        credit: "SDWA Archive",
        date: "Jul 2024",
      },
    ],
  },
  {
    id: "coaching-camps",
    category: "Coaching Camps",
    title: "District Self-Defence & Coaching Camps",
    subtitle: "Grassroots training across Sundargarh",
    location: "Rourkela · Sector-7 · Chhend · Rajgangpur",
    year: "2024–2026",
    cover: ASSETS.districtTeam,
    description:
      "Intensive Taolu weapon drills, Sanda sparring workshops, and school self-defence outreach camps run across Sundargarh dojos.",
    photos: [
      {
        id: "camp-1",
        src: ASSETS.districtTeam,
        caption: "Sundargarh District coaching camp squad",
        credit: "SDWA Training Camp",
        date: "2025",
      },
      {
        id: "camp-2",
        src: ASSETS.dojoPumas,
        caption: "PUMAS International Taolu & stance conditioning session",
        credit: "PUMAS International",
        date: "2025",
      },
      {
        id: "camp-3",
        src: ASSETS.dojoOriginalPower,
        caption: "Weapon drills and flexibility prep at Original Power Club",
        credit: "Original Power Club",
        date: "2025",
      },
      {
        id: "camp-4",
        src: ASSETS.wushuAction,
        caption: "High-intensity agility and combat conditioning",
        credit: "Sector-7 / Surabhi",
        date: "2026",
      },
    ],
  },
];

export const GALLERY_VIDEOS: GalleryVideo[] = [
  {
    id: "vid-gunshu-showcase",
    title: "Women's Gunshu Taolu Highlight — National Games Pathway",
    category: "National Games",
    duration: "02:18",
    date: "Feb 2025",
    thumbnail: ASSETS.riyaMedal,
    videoUrl: "https://www.wushuodisha.org",
    description:
      "Routine breakdown and podium highlights celebrating Rourkela athlete Riya Thakur's Bronze medal campaign at the 38th National Games.",
    verified: false,
    isHidden: true,
  },
  {
    id: "vid-state-rourkela",
    title: "30th Odisha State Wushu Championship · Rourkela Highlights",
    category: "State Championships",
    duration: "03:45",
    date: "Jul 2024",
    thumbnail: ASSETS.stateTeam,
    videoUrl: "https://www.wushuodisha.org",
    description:
      "District march-past, Taolu weapon finals, and Sanda bouts recorded during Rourkela's hosting of the 30th State Championship.",
    verified: false,
    isHidden: true,
  },
  {
    id: "vid-pumas-camp",
    title: "Taolu Nandu Jumps & Sanda Footwork Drill Session",
    category: "Coaching Camps",
    duration: "04:10",
    date: "Jan 2026",
    thumbnail: ASSETS.dojoPumas,
    videoUrl: "https://www.wushuodisha.org",
    description:
      "Training reel from Sundargarh coaching camps demonstrating stance transitions, staff control, and Sanda defensive timing.",
    verified: false,
    isHidden: true,
  },
];

export const GALLERY_PAGE_COPY: GalleryPageCopy = {
  header: {
    kicker: "Athletes · Teams · Championship Moments",
    title: "SDWA",
    accentWord: "Media Gallery",
    description:
      "Browse official championship photo albums and highlight videos from the 38th National Games in Dehradun, the 30th Odisha State Championship in Rourkela, and District Coaching Camps.",
    currentPage: "Gallery",
  },
  loadingLabel: "Loading gallery albums...",
  errorLabel: "Unable to load gallery.",
  mediaTypeAriaLabel: "Gallery media type",
  photoAlbumsTabLabel: "Photo Albums",
  videoGalleryTabLabel: "Video Gallery",
  categoryAriaLabel: "Filter gallery by category",
  allTabLabel: "All",
  albumsHeading: "Championship Albums",
  albumsSubtitle: "Select any album below to view its photo grid and enlarge images.",
  albumSingular: "Album",
  albumPlural: "Albums",
  photoSingular: "Photo",
  photoPlural: "Photos",
  openAlbumLabel: "Open Album",
  breadcrumbAriaLabel: "Album breadcrumb",
  allAlbumsBreadcrumbLabel: "All Albums",
  backToAlbumsLabel: "Back to Albums",
  videos: {
    heading: "Video Highlights",
    subtitle: "Competition reels, Taolu demonstrations, and coaching camp highlights.",
    videoSingular: "Video",
    videoPlural: "Videos",
    watchDetailsLabel: "Watch Highlight Details",
    closeAriaLabel: "Close video preview",
    openArchiveLabel: "Open Official Archive",
    closeLabel: "Close",
  },
};
