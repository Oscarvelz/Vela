/* Settings clusters (2.2.9): the fifteen sections live under five named
 * areas, so the main Settings screen stays short and related things are
 * found together. Section ids and their contents never changed — only
 * the roof over them is new.
 *
 * Who reads this map, stated plainly (Round 6, H5 — the header
 * once claimed the Settings view read it too; it never did): the
 * manual's doors read it (manual-nav's goToGo looks up the roof a
 * door must open), and the manual lint's check (l) watches its
 * census. The Settings view renders the same five trays itself —
 * always open since 2.2.19 — and reads the store's section state
 * for the folds inside them. The map once listed twelve of the
 * fourteen sections (manual and android were missing, so the
 * el-manual topic's own door fell through it silently); it is
 * complete now, and the lint keeps it so.
 *
 * About joined this map in 2.2.213: Oscar moved Acerca de inside
 * Privacy and data as its own fold, so the census is sixteen. */
export const SECTION_CLUSTER: Record<string, string> = {
  language: "cl-personal",
  profile: "cl-personal",
  appearance: "cl-personal",
  prefs: "cl-personal",
  partners: "cl-people",
  places: "cl-people",
  memories: "cl-people",
  archive: "cl-people",
  couple: "cl-cycle",
  cycle: "cl-cycle",
  privacy: "cl-privacy",
  data: "cl-privacy",
  about: "cl-privacy",
  manual: "cl-help",
  android: "cl-help",
  news: "cl-help",
};
