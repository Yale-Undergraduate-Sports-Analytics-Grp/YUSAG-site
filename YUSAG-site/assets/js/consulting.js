/* Consulting page: the "unlock" entrance (once per visit) and sections revealing as you scroll. */
{
  const ov = document.querySelector("[data-unlock]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = sessionStorage.getItem("yusag.unlocked") === "1"; sessionStorage.setItem("yusag.unlocked", "1"); } catch (e) {}
  if (ov) {
    if (reduce || seen) ov.remove();
    else {
      document.documentElement.classList.add("unlocking");
      const done = () => { ov.classList.add("open"); document.documentElement.classList.remove("unlocking"); setTimeout(() => ov.remove(), 1100); };
      const timer = setTimeout(done, 1250);
      ov.addEventListener("click", () => { clearTimeout(timer); done(); });
    }
  }
  // reveal sections as they scroll into view (they are visible without JS)
  const parts = document.querySelectorAll(".vault main .band:not(.c-head) .wrap");
  if (!reduce && "IntersectionObserver" in window) {
    parts.forEach((el) => el.classList.add("reveal"));
    const revealIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { threshold: 0.12 });
    parts.forEach((el) => revealIO.observe(el));
  }
}
