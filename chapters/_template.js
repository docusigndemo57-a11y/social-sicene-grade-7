/* ============================================================
   NEW CHAPTER TEMPLATE
   1. Copy this file and rename it, e.g. ss7-ch08-my-chapter.js
   2. Change the id below and fill in your levels.
   3. Add a matching entry in chapters/catalog.js.
   Tip: 4–6 levels per chapter, 5–10 steps per level.
   ============================================================ */
registerChapter({
  id: "ss7-ch08",            // must match the id in catalog.js

  // Optional timed true/false round. Every "tf" step in the levels is added automatically.
  showdown: {
    title: "Lightning Round",
    desc: "60-second true/false blitz on the whole chapter.",
    extra: [
      { q: "A statement that is true.", a: true },
      { q: "A statement that is false.", a: false }
    ]
  },

  levels: [
    {
      id: "l1",                                  // unique inside this chapter
      title: "Level name",
      sub: "One line about what this level covers",
      steps: [
        { t: "story", h: "Heading",
          body: `<p>A short paragraph. Wrap <span class="hl">key words</span> to highlight them.</p>` },

        { t: "mcq", q: "Question?",
          o: ["Right answer", "Wrong", "Wrong", "Wrong"],   // the order gets shuffled
          a: 0,                                            // index of the right option (0 = first)
          why: "Short explanation shown after answering." },

        { t: "tf", q: "A statement.", a: true, why: "Why it's true." },

        { t: "match", h: "Match the pairs",
          pairs: [["Term 1", "Meaning 1"], ["Term 2", "Meaning 2"], ["Term 3", "Meaning 3"]] },

        { t: "order", h: "Put these in order",
          items: ["First thing", "Second thing", "Third thing"] }   // write in the CORRECT order
      ]
    }
    // , { id: "l2", title: "...", sub: "...", steps: [ ... ] }
  ],

  // Optional exam practice
  exam: [
    { q: "Exam question?", m: "3 marks",
      pts: ["Key point 1", "Key point 2", "Key point 3"],
      model: "A full model answer written in sentences." }
  ]
});
