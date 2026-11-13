/* =========================================================================
   SITE SETTINGS — the only file you need to touch for these.
   ========================================================================= */
window.YUSAG_CONFIG = {
  // Every inquiry, contact message and coach comment is sent here.
  // Change it any time; nothing else in the site needs to change.
  contactEmail: "christopher.vantassel@yale.edu",

  // How forms are delivered (a static GitHub Pages site can't send email itself):
  //   "formsubmit" – free, no account. The FIRST message sent triggers an activation
  //                  email to contactEmail; click the link in it once and you're live.
  //   "formspree"  – free tier, needs an account. Put your form id below (e.g. "xyzabcd").
  formService: "formsubmit",
  formspreeId: "",

  // Team portal backend (Amazon Web Services). After you deploy yusag-backend.yaml,
  // copy the three values from the CloudFormation stack's "Outputs" tab:
  //   WebsiteRegion -> region,  WebsiteClientId -> clientId,  WebsiteApiUrl -> apiUrl
  // These aren't secrets; they only tell the site where to sign in.
  aws: {
    region: "PASTE_WebsiteRegion",
    clientId: "PASTE_WebsiteClientId",
    apiUrl: "PASTE_WebsiteApiUrl"
  },

  // The GitHub repo for this site, as "organization/repo" (e.g. "yusag-yale/yusag-site").
  // Turns on the "Write a new post" button for members on the Research page.
  githubRepo: "",

  // Shown in the footer.
  orgLine: "Yale Undergraduate Sports Analytics Group",
  location: "New Haven, Connecticut"
};
