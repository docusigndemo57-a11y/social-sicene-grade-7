/* ============================================================
   CHAPTER LIST — the only file you edit to add a chapter to the home page.

   To add a chapter:
   1. Copy chapters/_template.js, rename it (e.g. ss7-ch08-xyz.js), fill it in.
   2. Add one entry below. "id" must match the id inside that file.
   ============================================================ */
const CATALOG = [
  {
    id: "ss7-ch07",                               // unique, never change once used (progress is saved under it)
    file: "ss7-ch07-tribal-communities.js",       // file name inside the chapters/ folder
    subject: "Social Science",                    // chapters are grouped on the home page by subject
    number: 7,
    title: "Social Change in Tribal and Nomadic Communities",
    tagline: "Gonds, Ahoms, jhum farming and the Battle of Saraighat"
  },

  // Example of the next one (remove the // to switch it on):
  // {
  //   id: "ss7-ch08",
  //   file: "ss7-ch08-your-chapter.js",
  //   subject: "Social Science",
  //   number: 8,
  //   title: "Chapter title from the book",
  //   tagline: "One line that makes it sound fun"
  // },
];
