// Central place for allowed sizes (exact match)
export const SIZE_SPECS = {
  BANNER:  { width: 1200, height: 300, label: "1200×300 (4:1)",   note: "Full-width hero banner" },
  INLINE:  { width: 1200, height: 150, label: "1200×150 (8:1)",   note: "In-feed thin banner" },
  SIDEBAR: { width: 300,  height: 300, label: "300×300 (1:1)",    note: "Square sidebar tile" }
};

// Hard file cap (adjust if you want 4MB instead)
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
