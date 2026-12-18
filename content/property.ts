/**
 * All content for 61 Harte Street, Chelmer.
 * Every section of the site renders from this one object, so a new property
 * only needs a new file shaped like this (plus its photos, video, map and floor plan).
 *
 * Text tokens: {walk:<placeId>} and {bike:<placeId>} are replaced at render time
 * with the estimated minutes to that place (see lib/geo.ts).
 */

export type Photo = {
  src: string; // path under /public
  alt: string;
  /** true while the image is a still from the walkthrough video. Remove when replaced with a real photo. */
  still?: boolean;
  /** "contain" shows the whole photo in the room viewer instead of cropping it (for portrait shots). */
  fit?: "contain";
};

export type PlaceCategory = "school" | "go" | "shop" | "park";

export type Place = {
  id: string;
  category: PlaceCategory;
  name: string;
  note: string;
  latLng: [number, number];
};

export type Room = {
  id: string; // matches data-r on the floor plan SVG
  name: string;
  size?: string;
  text: string;
  /** seconds into the walkthrough video where this room appears */
  walkthroughAt?: number;
  photos: Photo[];
  /** viewBox of the floor plan to show when the room has no photos yet */
  planBox?: string;
};

export type DayMoment = {
  hour: number; // 24h decimal, e.g. 7.75 = 7:45 am
  kicker: string;
  title: string;
  text: string; // may contain {walk:id} / {bike:id} tokens
  chip: string;
  photo: string; // path under /public
};

const img = (name: string) => `/images/${name}.jpg`;

export const property = {
  slug: "61-harte-street-chelmer",
  meta: {
    title: "61 Harte Street, Chelmer",
    description: "A renovated Queenslander in Chelmer, Brisbane: tap through the rooms on the floor plan, play the walkthrough, explore the neighbourhood and spend a day at the house.",
    locale: "en_AU",
  },
  address: {
    street: "61 Harte Street",
    suburb: "Chelmer",
    city: "Brisbane",
    state: "QLD",
    postcode: "4068",
  },
  facts: [
    { value: "4", label: "bedrooms" },
    { value: "2", label: "bathrooms" },
    { value: "2", label: "car garage" },
    { value: "468 m²", label: "block" },
    { value: "North", label: "facing" },
  ],
  hero: { src: img("hero"), alt: "White weatherboard Queenslander with a gabled front, timber stairs up to a covered front deck, and a lawn beside the driveway" },

  /* ---------- "A Queenslander that opens up to the garden" ---------- */
  intro: {
    title: ["A Queenslander that ", "opens up", " to the garden"], // middle part is italic
    lead: "The original front rooms keep their character. Up a short flight of stairs, a new extension faces north over a tropical backyard.",
    columns: [
      { title: "Original home", items: ["Polished timber floors", "VJ walls and high ceilings", "Built-in cabinetry and banquette", "Bedroom opening to the front deck"] },
      { title: "New extension", items: ["Expansive glazing", "Polished concrete floors", "Marble island and walk-in pantry", "Covered deck and fenced lawn"] },
    ],
    compare: {
      before: { src: img("living-2"), alt: "Original home: front living room with VJ walls and timber floors", label: "Original home" },
      after: { src: img("back-living-2"), alt: "New extension: back living room with sliding glass and louvres", label: "New extension" },
    },
  },

  /* ---------- Floor plan tour ---------- */
  rooms: [
    { id: "front", name: "Front garden", text: "Gabled weatherboard front, timber stairs to a covered deck, and a lawn beside the driveway.", walkthroughAt: 0.3, photos: [{ src: img("hero"), alt: "Front of the house from the driveway" }] },
    { id: "frontdeck", name: "Front deck", size: "4.4 x 2.0 m", text: "Covered, with room for a table for two. Bedroom 3 opens straight onto it.", walkthroughAt: 1, photos: [{ src: img("front-deck-1"), alt: "Front deck looking over the garden to the street" }, { src: img("front-deck-2"), alt: "View to the front deck from inside" }] },
    { id: "hall", name: "Hall", text: "Polished timber floors and VJ walls run from the front door to the living area.", walkthroughAt: 1.3, photos: [{ src: img("hall"), alt: "Down the hall to the open front door", fit: "contain" }] },
    { id: "living", name: "Front living", size: "4.3 x 3.6 m", text: "Custom cabinetry along one wall, open to the dining area.", walkthroughAt: 1.667, photos: [{ src: img("living-1"), alt: "Front living looking towards the dining area and stairs" }, { src: img("living-2"), alt: "Front living and dining seen from the stairs" }, { src: img("living-3"), alt: "Front living from the hall", still: true }] },
    { id: "dining", name: "Dining", text: "Built-in banquette seating under the windows, beside the stairs up to the kitchen.", walkthroughAt: 1.8, photos: [{ src: img("living-2"), alt: "Dining table and banquette, with the hall beyond" }, { src: img("living-1"), alt: "Dining area and the stairs to the kitchen" }] },
    { id: "kitchen", name: "Kitchen", size: "4.21 x 3.20 m", text: "Marble benchtops and an oversized island, with the walk-in pantry behind.", walkthroughAt: 2.4, photos: [{ src: img("kitchen-1"), alt: "Kitchen island with the back living room beyond", still: true }, { src: img("kitchen-2"), alt: "Kitchen from the top of the stairs", still: true }] },
    { id: "backliving", name: "Back living", size: "4.21 x 7.00 m", text: "Expansive glazing and polished concrete floors, looking into the treetops.", walkthroughAt: 2.7, photos: [{ src: img("back-living-1"), alt: "Back living room with sliding glass along one side", still: true }, { src: img("back-living-2"), alt: "Back living room looking to the louvre windows", still: true }, { src: img("back-living-3"), alt: "Louvre windows and the door to the outside stairs", still: true }] },
    { id: "rear", name: "Back garden", text: "Fenced and tropically landscaped, with stairs up to the back living room.", walkthroughAt: 3.7, photos: [{ src: img("rear"), alt: "Back of the house from the lawn", fit: "contain" }, { src: img("backyard"), alt: "Back lawn from the outside stairs", still: true }] },
    { id: "reardeck", name: "Back deck", size: "3.53 x 7.53 m", text: "Covered entertaining at garden level, with a long timber bench and room for a big table.", walkthroughAt: 4.5, photos: [{ src: img("back-deck-1"), alt: "Covered back deck with bench, lounge chairs and dining table" }, { src: img("back-deck-2"), alt: "Back deck dining table looking out to the garden", fit: "contain" }, { src: img("back-deck-3"), alt: "Back deck lounge and steps to the lawn", still: true }] },
    { id: "bed4", name: "Main bedroom", size: "3.44 x 4.00 m", text: "Two windows, timber floors and its own ensuite.", photos: [{ src: img("bedroom-main"), alt: "Main bedroom with two windows and timber floors" }] },
    // planBox is the plan crop shown if a room has no photos.
    { id: "bed1", name: "Bedroom 1", size: "3.3 x 4.0 m", text: "At the front of the house, with windows on two sides.", photos: [{ src: img("bedroom-1"), alt: "Bedroom 1 with a green bedspread, a desk and windows on two sides" }], planBox: "240 1190 260 290" },
    { id: "bed2", name: "Bedroom 2", size: "3.3 x 3.8 m", text: "Off the front living area.", photos: [{ src: img("bedroom-2"), alt: "Bedroom 2 set up as a kids' room, with a loft bed and slide" }], planBox: "240 950 260 265" },
    { id: "bed3", name: "Bedroom 3", size: "3.1 x 3.9 m", text: "Opens straight onto the front deck.", photos: [{ src: img("bedroom-3"), alt: "Bedroom 3 with a colourful quilt and the door out to the front deck" }], planBox: "532 1085 256 270" },
    // No photos yet: add files and list them here. Until then the plan crop (planBox) is shown.
    { id: "bath", name: "Ensuite", text: "Freestanding clawfoot bath, double vanity and walk-in shower, off the main bedroom.", photos: [{ src: img("ensuite"), alt: "Ensuite with a clawfoot bath and a walk-in shower", fit: "contain" }, { src: img("ensuite-2"), alt: "Ensuite double vanity beside the doorway", fit: "contain" }], planBox: "240 445 265 180" },
    { id: "ensuite", name: "Bathroom", size: "3.3 x 1.4 m", text: "Shower, toilet and vanity, off the front living area.", photos: [{ src: img("bathroom"), alt: "Bathroom with green-blue tiles, a walk-in shower, toilet and vanity", fit: "contain" }], planBox: "240 855 265 120" },
    { id: "pantry", name: "Walk-in pantry", text: "Shelving on two sides, directly behind the kitchen.", photos: [{ src: img("pantry"), alt: "Walk-in pantry with timber benches, open shelving and a coffee machine", fit: "contain" }], planBox: "540 640 245 105" },
  ] satisfies Room[],
  defaultRoom: "living",

  /* ---------- Walkthrough video ---------- */
  walkthrough: {
    src: "/video/walkthrough.mp4",
    poster: "/video/walkthrough-poster.jpg",
    duration: 5.06,
    rates: [[0.4, "Slow"], [0.7, "Medium"], [1, "Fast"]] as [number, string][],
    /** [seconds, roomId]: which room is current from that time onward */
    segments: [[0, "front"], [0.9, "frontdeck"], [1.15, "hall"], [1.6, "living"], [1.78, "dining"], [2.1, "kitchen"], [2.6, "backliving"], [3.3, "rear"], [4.25, "reardeck"]] as [number, string][],
    /** [seconds, x, y] in floor plan SVG units: the marker's route */
    path: [[0, 640, 1665], [0.5, 565, 1590], [0.85, 512, 1530], [1, 512, 1450], [1.15, 518, 1345], [1.35, 513, 1230], [1.6, 512, 1080], [1.75, 520, 940], [1.85, 523, 850], [2, 523, 785], [2.15, 523, 690], [2.35, 530, 590], [2.6, 535, 440], [2.85, 565, 290], [3.05, 650, 180], [3.25, 738, 110], [3.4, 738, 58], [4.05, 640, 58], [4.2, 505, 58], [4.35, 440, 90], [4.55, 372, 130], [4.75, 372, 300], [5.07, 372, 410]] as [number, number, number][],
  },

  /* ---------- Neighbourhood ---------- */
  area: {
    title: ["Walk to school. ", "Train to the city in 16 minutes."], // second part italic
    lead: "Harte Street sits a block from the Brisbane River, in the bend where Chelmer meets Graceville, with Indooroopilly over the bridges.",
    home: [-27.5148, 152.98] as [number, number],
    city: { label: "City", latLng: [-27.4698, 153.0251] as [number, number] },
    /** stat tiles: value is either fixed text or computed from a place */
    stats: [
      { compute: "walk", place: "graceville-ss", label: "walk to Graceville State School" },
      { compute: "walk", place: "chelmer-station", label: "walk to Chelmer station" },
      { fixed: "16 min", label: "train from Chelmer to Central" },
      { compute: "bike", place: "indooroopilly-sc", label: "bike ride to Indooroopilly Shopping Centre" },
    ],
    categories: [
      { id: "school", label: "Schools", color: "#e5a000" },
      { id: "go", label: "Transport", color: "#2f6fe0" },
      { id: "shop", label: "Shopping", color: "#c8401f" },
      { id: "park", label: "Parks and river", color: "#2f8f52" },
    ] as { id: PlaceCategory; label: string; color: string }[],
    places: [
      { id: "graceville-ss", category: "school", name: "Graceville State School", note: "State primary, Prep to Year 6. Catchment school", latLng: [-27.5175, 152.9787] },
      { id: "indooroopilly-shs", category: "school", name: "Indooroopilly State High School", note: "State high, Years 7 to 12. Catchment school", latLng: [-27.5005, 152.984] },
      { id: "christ-the-king", category: "school", name: "Christ the King School", note: "Catholic primary, Prep to Year 6", latLng: [-27.5197, 152.9774] },
      { id: "st-peters", category: "school", name: "St Peters Lutheran College", note: "Independent, Prep to Year 12", latLng: [-27.5059, 152.9828] },
      { id: "brigidine", category: "school", name: "Brigidine College", note: "Catholic girls, Years 7 to 12", latLng: [-27.5005, 152.9804] },
      { id: "ambrose-treacy", category: "school", name: "Ambrose Treacy College", note: "Catholic college for boys", latLng: [-27.5075, 152.9669] },
      { id: "holy-family", category: "school", name: "Holy Family Primary School", note: "Catholic primary, Prep to Year 6", latLng: [-27.4999, 152.98] },
      { id: "chelmer-station", category: "go", name: "Chelmer station", note: "Ipswich and Springfield lines, about 16 min to Central", latLng: [-27.512, 152.9728] },
      { id: "graceville-station", category: "go", name: "Graceville station", note: "Ipswich and Springfield lines", latLng: [-27.5206, 152.9759] },
      { id: "indooroopilly-station", category: "go", name: "Indooroopilly station", note: "Ipswich and Springfield lines", latLng: [-27.5028, 152.976] },
      { id: "jack-pesch", category: "go", name: "Jack Pesch Bridge", note: "Walking and cycling bridge to Indooroopilly", latLng: [-27.5059, 152.9742] },
      { id: "indooroopilly-sc", category: "shop", name: "Indooroopilly Shopping Centre", note: "Over 260 stores, with Myer, David Jones, Coles and Woolworths", latLng: [-27.5, 152.9722] },
      { id: "graceville-riverside", category: "shop", name: "Graceville Riverside Village", note: "Shopping precinct on Graceville Avenue", latLng: [-27.5227, 152.9882] },
      { id: "graceville-fiveways", category: "shop", name: "Graceville Fiveways", note: "Local shopping precinct", latLng: [-27.5249, 152.981] },
      { id: "brisbane-river", category: "park", name: "Brisbane River", note: "Indooroopilly Reach, just east of the house", latLng: [-27.516, 152.987] },
      { id: "laurel-avenue", category: "park", name: "Laurel Avenue", note: "Heritage camphor laurels, voted Brisbane's best street in 1999", latLng: [-27.5135, 152.9699] },
      { id: "graceville-memorial-park", category: "park", name: "Graceville Memorial Park", note: "Park, oval and croquet club", latLng: [-27.5179, 152.975] },
      { id: "sherwood-arboretum", category: "park", name: "Sherwood Arboretum", note: "15 hectares of riverside trees and wetland", latLng: [-27.5311, 152.9745] },
    ] satisfies Place[],
    defaultCategory: "school" as PlaceCategory,
    /** Walking rings drawn around the house, in minutes */
    walkRings: [5, 10, 20],
    note: "Rings show roughly 5, 10 and 20 minutes on foot. Distances are straight-line from the house, and walking and cycling times are estimates. School catchments are as stated in the listing, so check them with the Department of Education before relying on them. Place locations are from Wikipedia and OpenStreetMap.",
    /**
     * The basemap is a 1024 x 1024 px square of OpenStreetMap zoom 15 tiles
     * (x 30307 to 30310, y 18989 to 18992), restyled and saved at 1600 px.
     * All overlay coordinates below are in that 1024 px space.
     */
    map: {
      src: "/map/chelmer.webp",
      renderedPx: 1600,
      zoom: 15,
      tileX0: 30307,
      tileY0: 18989,
      sizePx: 1024,
      metresPerPx: 4.2378,
      attribution: "Map data © OpenStreetMap contributors",
      rail: [[318, 0], [311, 112], [275, 165], [255, 210], [240, 280], [237, 354], [248, 430], [275, 505], [309, 580], [350, 690], [378, 780], [393, 853], [402, 950], [408, 1024]] as [number, number][],
      /** [text, x, y, rotationDeg, fontSize] */
      labels: [["Chelmer", 178, 440, 0, 24], ["Graceville", 455, 560, 0, 22], ["Sherwood", 470, 905, 0, 22], ["Indooroopilly", 120, 112, 0, 20], ["Tennyson", 905, 745, 0, 18], ["Fig Tree Pocket", 70, 815, 0, 16], ["Brisbane River", 575, 470, 46, 19], ["Lone Pine Koala Sanctuary", 150, 995, 0, 14]] as [string, number, number, number, number][],
    },
  },

  /* ---------- A day at 61 Harte ---------- */
  day: {
    kickerDefault: "A day at 61 Harte",
    moments: [
      { hour: 6.5, kicker: "Weekday", title: "Coffee on the front deck", text: "The street is still quiet. Frangipani and poinciana frame the view from the little table by the front door.", chip: "Covered front deck", photo: img("front-deck-2") },
      { hour: 7.75, kicker: "Weekday", title: "The walk to school", text: "Graceville State School is about {walk:graceville-ss} minutes away on foot, through quiet residential streets.", chip: "Catchment: Graceville State School", photo: img("hero") },
      { hour: 8.25, kicker: "Weekday", title: "Into the city", text: "Chelmer station is about a {walk:chelmer-station} minute walk, and trains reach Central in around 16 minutes.", chip: "16 min train to Central", photo: img("hall") },
      { hour: 11, kicker: "Saturday", title: "A slow weekend", text: "Wander under the camphor laurels on Laurel Avenue, {walk:laurel-avenue} minutes away, or ride {bike:sherwood-arboretum} minutes to Sherwood Arboretum by the river.", chip: "Fenced, tropical backyard", photo: img("rear") },
      { hour: 15.5, kicker: "Afternoon", title: "The window seat", text: "The house faces north. Afternoons belong to the banquette in the front living room, beside the record player.", chip: "North-facing", photo: img("living-1") },
      { hour: 18, kicker: "Evening", title: "Dinner at the marble island", text: "Cook at the oversized island while everyone settles into the back living room, with the louvres open.", chip: "Marble island and walk-in pantry", photo: img("kitchen-1") },
      { hour: 19.5, kicker: "Evening", title: "Out on the back deck", text: "The covered deck takes the long table and the lounge chairs, a few steps above the lawn.", chip: "Covered entertaining deck", photo: img("back-deck-1") },
      { hour: 21.5, kicker: "Night", title: "Lights out", text: "Back to the quiet front of the house, with timber floors, VJ walls and a leafy street by the river.", chip: "Main bedroom with ensuite", photo: img("bedroom-main") },
    ] satisfies DayMoment[],
    /** scroll starts and ends at these hours */
    startHour: 5.6,
    endHour: 22.4,
    /** [hour, skyTop, skyBottom]: interpolated linearly */
    sky: [[5, "#101c3e", "#3b3f74"], [6, "#4d6aa8", "#f6b48e"], [7, "#7fb6e2", "#fde0c2"], [9.5, "#5aa6e3", "#d6eef9"], [14, "#3f97dc", "#c4e6f7"], [16.8, "#5c9fd8", "#f7dfb2"], [18, "#5168a8", "#ffad73"], [18.8, "#2e3672", "#e07c6e"], [19.8, "#161f4a", "#41407a"], [22.5, "#0a112c", "#1b2350"]] as [number, string, string][],
    /** landscape element colours: [day, night]. Golden hour warms the day colour toward #ff8a4a by 28%. */
    landscape: {
      hills: ["#a8cdb3", "#1a2748"], trees: ["#5e9b6e", "#121d38"], trunk: ["#6b4a35", "#120f22"],
      pc: ["#e8492a", "#3a1e3a"], pr: ["#c2321b", "#2a1530"], pg: ["#4b8452", "#111b30"],
      ptrunk: ["#8a7158", "#0e1730"], pfr: ["#3f8a57", "#0e1a30"], ground: ["#8cc56a", "#13203a"],
      bat: ["#3b4648", "#0b1222"], batl: ["#2a3234", "#070c18"], body: ["#f7f4ed", "#2c3558"], wb: ["#e2ddd3", "#232b4a"],
      roof: ["#bfc8cc", "#1b2244"], fin: ["#9aa4a8", "#1b2244"], vent: ["#c9c3b8", "#1e2548"], awn: ["#f2f0ea", "#2a3152"],
      wf: ["#f7f4ed", "#3b2f3a"], rail: ["#ffffff", "#323b5e"], bal: ["#ffffff", "#323b5e"], stair: ["#e9e4da", "#262e4e"], srail: ["#ffffff", "#323b5e"],
    } as Record<string, [string, string]>,
  },

  /* ---------- Gallery: span "w" = 2 columns, "t" = 2 rows ---------- */
  gallery: [
    { src: img("hero"), alt: "Front of the house from the driveway", span: "w t" },
    { src: img("front-deck-2"), alt: "Front deck looking out to the street", span: "" },
    { src: img("living-2"), alt: "Front living and dining", span: "" },
    { src: img("living-1"), alt: "Dining area and stairs to the kitchen", span: "w" },
    { src: img("kitchen-1"), alt: "Kitchen island and back living room", span: "" },
    { src: img("back-living-2"), alt: "Back living room with louvres", span: "w" },
    { src: img("bedroom-main"), alt: "Main bedroom", span: "" },
    { src: img("back-deck-1"), alt: "Covered back deck", span: "t" },
    { src: img("front-deck-1"), alt: "Front deck chairs and table", span: "" },
    { src: img("rear"), alt: "Rear of the house from the lawn", span: "t" },
    { src: img("back-deck-2"), alt: "Back deck dining", span: "t" },
    { src: img("back-living-3"), alt: "Louvres and the door to the outside stairs", span: "" },
  ],

  /* ---------- Enquire ---------- */
  enquire: {
    title: ["Come and see it ", "in person"], // second part italic
    lead: "Inspections are by appointment. Contact the agents for the price and to book a time.",
    details: [
      { label: "Address", value: "61 Harte Street, Chelmer QLD 4068" },
      { label: "Land", value: "468 m²" },
      { label: "Catchment schools", value: "Graceville State School, Indooroopilly State High" },
      { label: "Parking", value: "2 car garage" },
    ],
    agents: [
      { name: "Cameron Crouch", role: "Principal, Ray White Sherwood", phone: "0488 110 143", tel: "+61488110143", email: "ccrouch@raywhite.com" },
      { name: "Shay Watene", role: "Sales Executive, Ray White Sherwood", phone: "0451 154 558", tel: "+61451154558", email: "shay.watene@raywhite.com" },
    ],
    office: "Office: 661 Sherwood Road, Sherwood, (07) 3379 3535.",
    listingUrl: "https://raywhitesherwood.com.au/properties/residential-for-sale/qld/chelmer-4068/house/3632693",
    listingLabel: "View the full listing",
  },

  /* ---------- Interface copy ----------
   * Headings, labels and messages used around the site. {name} placeholders are
   * filled in at render time (see lib/text.ts).
   */
  ui: {
    wordmark: "61 Harte St",
    nav: {
      label: "Sections",
      links: [
        { href: "#home", label: "The home" },
        { href: "#tour", label: "Tour" },
        { href: "#area", label: "Neighbourhood" },
        { href: "#day", label: "A day here" },
      ],
      enquire: "Enquire",
    },
    hero: {
      /** the italic line under the street address */
      place: "{suburb}, {city}",
      tour: "Tap through the rooms",
      walkthrough: "Play the walkthrough",
    },
    intro: {
      compareLabel: "Drag to compare the original home with the new extension",
      compareHint: "Drag across the photo to move between old and new.",
    },
    tour: {
      title: ["Tap a room ", "to step inside"], // second part italic
      lead: "Every shaded room has photos. Switch to the walkthrough and the marker follows the route from the street to the back deck.",
      tabPhotos: "Photos",
      tabWalkthrough: "Walkthrough",
      prevPhoto: "Previous photo",
      nextPhoto: "Next photo",
      enlarge: "Enlarge: {alt}",
      counter: "{n} of {total}",
      still: "Still from the walkthrough",
      noPhotos: "Photos coming soon",
      noPhotoLabel: "No photo yet",
      planLabel: "Floor plan. Choose a room to see its photos.",
      planNote: "Rooms without photos show where they sit in the house. Measurements are from the floor plan and are approximate.",
      seeInWalkthrough: "See it in the walkthrough",
      videoLabel: "Time-lapse walkthrough of the house",
      loading: "Loading the walkthrough",
      loadingProgress: "Loading the walkthrough, {mb} MB",
      loadError: "The walkthrough could not load. Reload the page to try again.",
      play: "Play",
      pause: "Pause",
      replay: "Replay",
      seekLabel: "Position in the walkthrough",
      speedLabel: "Playback speed",
    },
    area: {
      mapLabel: "Street map of Chelmer and Graceville with the house, the river, the railway and nearby places",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      categoriesLabel: "Show places",
      minutes: "{n} min",
      walk: "{n} min walk",
      bike: "{n} min by bike",
      about: "about {how}",
      city: "{label}, {distance}",
    },
    day: {
      hint: "Scroll to move through the day",
      timelineLabel: "Jump to a time of day",
      am: "am",
      pm: "pm",
    },
    gallery: {
      title: "Gallery",
      open: "Open photo: {alt}",
    },
    lightbox: {
      label: "Photo viewer",
      prev: "Previous photo",
      next: "Next photo",
      close: "Close",
    },
  },
};

export type Property = typeof property;
