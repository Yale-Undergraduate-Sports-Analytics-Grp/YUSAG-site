/* =========================================================================
   EDITABLE CONTENT: any YUSAG member can update these lists.
   Keep the punctuation (quotes, commas, braces) exactly as in the examples.
   ========================================================================= */
window.YUSAG_CONTENT = {

  // Home page stats band. Numbers count up when the page loads.
  stats: [
    { value: 3, label: "Sports we analyze" },
    { value: 6, label: "Student analysts" },
    { value: 2, label: "Partner teams this season" }
  ],

  // "The team" section on the home page, in this order.
  // Optional: photo: "assets/img/team/first-last.jpg"  (square photo works best)
  team: [
    { name: "Christopher Van Tassel", role: "Founder" },
    { name: "Ben Kim", role: "Head of Football Analytics" },
    { name: "Simeon Levesque", role: "Head of Baseball Analytics" },
    { name: "Eli Ratner", role: "Analyst" },
    { name: "Nic Spangler-Torres", role: "Analyst" }
  ],

  // Research page: open questions members can claim. fmt is "Solo" or "Group";
  // lvl is "Starter", "Intermediate" or "Advanced".
  ideas: [
    { sport: "Football", fmt: "Group", lvl: "Intermediate", t: "Do Ivy coaches go for it on fourth down as often as the math says they should?", d: "Compare real fourth-down calls with what a win-probability model recommends." },
    { sport: "Football", fmt: "Group", lvl: "Advanced", t: "Which plays have swung The Game?", d: "A win-probability model for Yale–Harvard that finds each matchup's turning points." },
    { sport: "Basketball", fmt: "Solo", lvl: "Starter", t: "Does Ivy Madness reward the best regular-season team?", d: "How often the conference tournament sends a team other than the league's strongest to March Madness." },
    { sport: "Basketball", fmt: "Solo", lvl: "Intermediate", t: "Does the second night of a back-to-back weekend hurt Ivy teams?", d: "Look at shooting, turnovers and pace in Saturday games after Friday road trips." },
    { sport: "Basketball", fmt: "Solo", lvl: "Starter", t: "How much is home court worth in the Ivy League?", d: "Estimate home advantage by arena, and check whether it has changed over time." },
    { sport: "Baseball", fmt: "Solo", lvl: "Intermediate", t: "How does pitcher fatigue show up across a weekend series?", d: "Track results by pitch count and by game of the series." },
    { sport: "Baseball", fmt: "Group", lvl: "Advanced", t: "Can spray charts improve Ivy defensive positioning?", d: "Map where each hitter puts the ball in play and test how much shifting would have saved." },
    { sport: "Hockey", fmt: "Group", lvl: "Advanced", t: "An expected-goals model for ECAC Hockey", d: "Value shots by location and type, then see which teams beat or trail their xG." },
    { sport: "Soccer", fmt: "Solo", lvl: "Starter", t: "How many Ivy soccer goals come from set pieces?", d: "Chart corners, free kicks and penalties, and see which teams rely on them most." },
    { sport: "Lacrosse", fmt: "Solo", lvl: "Intermediate", t: "What is a faceoff win worth in Ivy lacrosse?", d: "Turn faceoff percentage into expected goals and wins." },
    { sport: "Squash", fmt: "Solo", lvl: "Starter", t: "Does winning the first game predict the match in college squash?", d: "Measure how often first-game winners go on to take the match, by seed." }
  ]
};
