const defaultJobs = [
  {id:1,title:"Frontend Developer",company:"Northstar Digital",location:"Bengaluru, India",salary:"₹6–10 LPA",category:"Development",type:"Full-time",initials:"N",description:"Build clean, accessible web experiences using HTML, CSS and JavaScript. Work closely with designers and backend developers."},
  {id:2,title:"Python Developer",company:"Bluepeak Technologies",location:"Kolkata, India",salary:"₹4–7 LPA",category:"Development",type:"Full-time",initials:"B",description:"Help develop and maintain Python applications. Familiarity with APIs, databases and problem solving is useful."},
  {id:3,title:"Data Analyst",company:"Metric Labs",location:"Mumbai, India",salary:"₹5–8 LPA",category:"Data",type:"Full-time",initials:"M",description:"Turn business data into useful insights. Work with spreadsheets, SQL and visualisation tools."},
  {id:4,title:"Java Developer Intern",company:"CodeCraft",location:"Pune, India",salary:"₹15k–20k / month",category:"Development",type:"Internship",initials:"C",description:"Learn from an engineering team while contributing to Java applications and writing maintainable code."},
  {id:5,title:"UI/UX Designer",company:"Studio Form",location:"Remote",salary:"₹3–5 LPA",category:"Design",type:"Full-time",initials:"S",description:"Design intuitive digital products, create wireframes and prototypes, and collaborate with product teams."},
  {id:6,title:"Junior Web Designer",company:"Pixel & Co.",location:"Delhi, India",salary:"₹12k–18k / month",category:"Design",type:"Part-time",initials:"P",description:"Support website design projects, prepare page layouts and help maintain consistent visual styles."}
];

const JOBS_KEY = "jobfinder_jobs";
const APPLICATIONS_KEY = "jobfinder_applications";
const $ = (selector) => document.querySelector(selector);

function getJobs() {
  try {
    const saved = JSON.parse(localStorage.getItem(JOBS_KEY));
    return Array.isArray(saved) && saved.length ? saved : defaultJobs;
  } catch {
    return defaultJobs;
  }
}

let jobs = getJobs();

function renderJobs(list) {
  const grid = $("#jobGrid");
  grid.innerHTML = "";
  $("#resultsCount").textContent = `${list.length} ${list.length === 1 ? "job" : "jobs"} available`;
  $("#jobCountStat").textContent = String(jobs.length).padStart(2, "0");
  $("#emptyState").classList.toggle("hidden", list.length !== 0);

  list.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";
    card.innerHTML = `
      <div class="card-top">
        <div class="company-mark">${escapeHTML(job.initials || job.company.charAt(0))}</div>
        <span class="job-type">${escapeHTML(job.type)}</span>
      </div>
      <h3>${escapeHTML(job.title)}</h3>
      <p class="company-name">${escapeHTML(job.company)}</p>
      <div class="job-meta">
        <span>⌖ ${escapeHTML(job.location)}</span>
        <span>▦ ${escapeHTML(job.category)}</span>
      </div>
      <div class="card-bottom">
        <span class="salary">${escapeHTML(job.salary)}</span>
        <button class="apply-button" type="button" data-apply="${job.id}">Apply now →</button>
      </div>`;
    grid.appendChild(card);
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function filterJobs() {
  const keyword = ($("#inlineSearch").value || $("#searchInput").value).trim().toLowerCase();
  const location = $("#locationInput").value.trim().toLowerCase();
  const category = $("#categoryFilter").value;
  const type = $("#typeFilter").value;

  const filtered = jobs.filter((job) => {
    const matchesKeyword = !keyword || `${job.title} ${job.company} ${job.category}`.toLowerCase().includes(keyword);
    const matchesLocation = !location || job.location.toLowerCase().includes(location);
    const matchesCategory = category === "all" || job.category === category;
    const matchesType = type === "all" || job.type === type;
    return matchesKeyword && matchesLocation && matchesCategory && matchesType;
  });
  renderJobs(filtered);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function openApplication(jobId) {
  const job = jobs.find((item) => String(item.id) === String(jobId));
  if (!job) return;
  $("#appliedJobId").value = job.id;
  $("#modalJobTitle").textContent = `${job.title} at ${job.company}`;
  $("#applicationModal").showModal();
}

$("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  $("#inlineSearch").value = $("#searchInput").value;
  filterJobs();
  $("#jobs").scrollIntoView({ behavior: "smooth" });
});

["inlineSearch", "locationInput", "categoryFilter", "typeFilter"].forEach((id) => {
  $("#" + id).addEventListener("input", filterJobs);
  $("#" + id).addEventListener("change", filterJobs);
});

$("#clearFilters").addEventListener("click", clearFilters);
$("#emptyReset").addEventListener("click", clearFilters);

function clearFilters() {
  $("#searchInput").value = "";
  $("#inlineSearch").value = "";
  $("#locationInput").value = "";
  $("#categoryFilter").value = "all";
  $("#typeFilter").value = "all";
  renderJobs(jobs);
}

document.addEventListener("click", (event) => {
  const applyButton = event.target.closest("[data-apply]");
  if (applyButton) openApplication(applyButton.dataset.apply);

  const popular = event.target.closest("[data-search]");
  if (popular) {
    $("#searchInput").value = popular.dataset.search;
    $("#inlineSearch").value = popular.dataset.search;
    filterJobs();
    $("#jobs").scrollIntoView({ behavior: "smooth" });
  }
});

$("#applicationForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.target.reportValidity()) return;

  const applications = JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
  const job = jobs.find((item) => String(item.id) === $("#appliedJobId").value);
  applications.push({
    id: Date.now(),
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    name: $("#applicantName").value.trim(),
    email: $("#applicantEmail").value.trim(),
    phone: $("#applicantPhone").value.trim(),
    note: $("#applicantNote").value.trim(),
    submittedAt: new Date().toISOString()
  });
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
  $("#applicationModal").close();
  event.target.reset();
  showToast("Application submitted successfully!");
});

$("#closeModal").addEventListener("click", () => $("#applicationModal").close());
$("#cancelApplication").addEventListener("click", () => $("#applicationModal").close());

$("#menuToggle").addEventListener("click", () => {
  const links = $("#navLinks");
  const isOpen = links.classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(isOpen));
});

$("#navLinks").addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    $("#navLinks").classList.remove("open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
  }
});

$("#year").textContent = new Date().getFullYear();
renderJobs(jobs);
