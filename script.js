// Yonas Dargie Tegegn: portfolio

const email = "yoniyome@gmail.com";

/* Phone menu */
const menu = document.querySelector(".menu");
const menuButton = document.querySelector(".menu-button");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });

/* Mark the section on screen, in the menu and on the side line */
const header = document.querySelector(".header");
const sections = [...document.querySelectorAll("main > section[id]")];
const links = [...document.querySelectorAll(".menu a, .rail a")];

function markSection() {
  const middle = window.innerHeight * 0.4;
  let current = sections[0];
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= middle) current = s; });
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atEnd) current = sections[sections.length - 1];

  links.forEach((link) => {
    if (link.hash === `#${current.id}`) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  header.classList.toggle("scrolled", window.scrollY > 10);
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

/* Contact form: opens the visitor's email app with the message filled in */
document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const subject = encodeURIComponent(data.get("subject"));
  const body = encodeURIComponent(data.get("message"));
  window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
});

/* Copy the email address */
const copy = document.querySelector("#copy");
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email);
    copy.textContent = "Copied";
  } catch {
    copy.textContent = "Select the address to copy it";
  }
  setTimeout(() => { copy.textContent = "Copy address"; }, 2500);
});
