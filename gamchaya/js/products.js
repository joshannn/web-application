// Put your scraped products inside this array. While it is empty, the page shows skeletons.
//
// {
//   id: "p1",                        // unique text
//   name: "Cotton cap",
//   price: 650,                      // number, in rupees
//   side: "sun",                     // "sun" or "shade"
//   image: "images/cap.jpg",         // local path or https link (optional)
//   description: "Short description"  // optional
// }
const PRODUCTS = [
  {
    id: "p01",
    name: "Summer Cotton Vintage Cap",
    price: 700,
    side: "sun",
    image: "images/p01.jpg",
    description: "A breathable cotton cap with a classic worn-in look for sunny days."
  },
  {
    id: "p02",
    name: "Vintage Retro Square Sunglasses",
    price: 144,
    side: "sun",
    image: "images/p02.jpg",
    description: "Unisex retro square sunglasses built to cut bright daytime glare."
  },
  {
    id: "p03",
    name: "Folding Sun & Rain Umbrella",
    price: 455,
    side: "sun",
    image: "images/p03.jpg",
    description: "A compact three-fold umbrella that shields you from both sun and sudden showers."
  },
  {
    id: "p04",
    name: "Double Head LED Desk Lamp",
    price: 890,
    side: "shade",
    image: "images/p04.jpg",
    description: "A rechargeable LED desk lamp with dual heads and three lighting modes."
  },
  {
    id: "p05",
    name: "Nescafe Ceramic Mug 250ml",
    price: 274,
    side: "shade",
    image: "images/p05.jpg",
    description: "A sturdy 250ml ceramic mug suited for slow morning coffee or evening tea."
  },
  {
    id: "p06",
    name: "Tulip Fiber Cushion (Set of 5)",
    price: 1299,
    side: "shade",
    image: "images/p06.jpg",
    description: "A set of five striped 16x16 fiber cushions to make any sofa or bed cozier."
  },
  {
    id: "p07",
    name: "1000ml Thermos Vacuum Flask",
    price: 712,
    side: "sun",
    image: "images/p07.jpg",
    description: "A leakproof stainless steel flask that keeps drinks hot or cold on outdoor trips."
  },
  {
    id: "p08",
    name: "900ml Sports Water Bottle",
    price: 195,
    side: "sun",
    image: "images/p08.jpg",
    description: "A lightweight BPA-free bottle with time markers and a straw for staying hydrated."
  },
  {
    id: "p09",
    name: "Large Brim Summer Bucket Hat",
    price: 899,
    side: "sun",
    image: "images/p09.jpg",
    description: "A wide-brimmed outdoor bucket hat that shades your face and neck during travel."
  },
  {
    id: "p10",
    name: "White Nights – Fyodor Dostoyevsky",
    price: 235,
    side: "shade",
    image: "images/p10.jpg",
    description: "A timeless Penguin Classics paperback about love, longing, and quiet nights."
  },
  {
    id: "p11",
    name: "13cm Moon Night Lamp USB",
    price: 890,
    side: "shade",
    image: "images/p11.jpg",
    description: "A soft USB-powered moon lamp on a wooden stand for calm bedside lighting."
  },
  {
    id: "p12",
    name: "Blue Floral Ceramic Mug w/ Lid",
    price: 416,
    side: "shade",
    image: "images/p12.jpg",
    description: "A floral ceramic coffee and tea cup with a matching lid to keep drinks warm."
  }
];

// Stand-ins for demonstrating the cart before real products are added.
const SAMPLE_PRODUCTS = [
  { id: 's1', name: 'Sample item A', price: 500, side: 'sun', description: 'A stand-in item for testing.' },
  { id: 's2', name: 'Sample item B', price: 850, side: 'shade', description: 'A stand-in item for testing.' },
  { id: 's3', name: 'Sample item C', price: 1200, side: 'sun', description: 'A stand-in item for testing.' },
  { id: 's4', name: 'Sample item D', price: 300, side: 'shade', description: 'A stand-in item for testing.' }
];
