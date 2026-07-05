const titles = {
  dashboard: "Overview",
  schedule: "Schedule",
  practice: "Practice",
  helpbot: "Helpbot",
  handoff: "Checks"
};

if (window.lucide) {
  window.lucide.createIcons();
}

const baseSlots = [
  ["Mon", "6:30 PM", "15-minute prep call", "Review boundaries, visit goal, and escalation rules."],
  ["Wed", "7:30 PM", "AI roleplay warm-up", "Practise the scenario before an assigned elder interaction."],
  ["Thu", "6:00 PM", "Elder befriending visit", "Matched for language comfort and short travel time."],
  ["Sat", "10:00 AM", "Community meal support", "Low-risk shift with VWO staff present on-site."],
  ["Sun", "8:00 PM", "Reflection and handoff", "Submit notes, risks, and follow-up requests."]
];

const workflowCopy = {
  intake: "Intake creates a clean volunteer profile with consent, preferred language, days, and risk boundaries before any case data is shown.",
  match: "Matching converts availability into recommended VWO slots, then checks travel load, language fit, and whether supervision is needed.",
  train: "Training uses simulated video roleplay and transcript scoring to decide whether the volunteer is ready for first contact.",
  serve: "During service, the app gives calendar reminders, redacted helpbot guidance, and simple escalation routes instead of long forms.",
  review: "After each session, the transcript, reflection, and risk flags become a supervisor-visible handoff for review and sign-off."
};

const languageLines = {
  en: {
    ai: "\"I do not want to trouble anyone. I am okay lah.\"",
    transcript: "I do not want to trouble anyone. I am okay lah."
  },
  zh: {
    ai: "\"我不想麻烦别人。我还可以。\"",
    transcript: "我不想麻烦别人。我还可以。"
  },
  ms: {
    ai: "\"Saya tidak mahu menyusahkan orang. Saya okay.\"",
    transcript: "Saya tidak mahu menyusahkan orang. Saya okay."
  },
  ta: {
    ai: "\"நான் யாருக்கும் தொந்தரவு செய்ய விரும்பவில்லை. நான் சரி.\"",
    transcript: "நான் யாருக்கும் தொந்தரவு செய்ய விரும்பவில்லை. நான் சரி."
  }
};

const sentimentLines = {
  reserved: "I do not want to trouble anyone. I am okay lah.",
  anxious: "I am worried I will forget the appointment again.",
  lonely: "Some days nobody calls, so I just sit quietly.",
  upset: "Everyone keeps telling me what to do. I do not like it."
};

const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const pageTitle = document.querySelector("#pageTitle");

function showView(id) {
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === id));
  views.forEach((view) => view.classList.toggle("active", view.id === id));
  pageTitle.textContent = titles[id];
}

navItems.forEach((item) => {
  item.addEventListener("click", () => showView(item.dataset.view));
});

document.querySelector("#openHandoff").addEventListener("click", () => showView("handoff"));

const timeline = document.querySelector("#timeline");
const hoursRange = document.querySelector("#hoursRange");
const hoursOut = document.querySelector("#hoursOut");
const matchScore = document.querySelector("#matchScore");

function renderTimeline(hours = 5, focus = "Elder befriending", comfort = "New volunteer") {
  const selectedDays = [...document.querySelectorAll(".day-picker input:checked")].map((item) => item.value);
  const slotCount = Math.min(4, Math.max(2, Math.round(hours / 2)));
  const slots = baseSlots.filter(([day]) => selectedDays.includes(day)).slice(0, slotCount);
  const visibleSlots = slots.length ? slots : baseSlots.slice(0, 2);
  timeline.innerHTML = slots
    .length
    ? visibleSlots
    .map(
      ([day, time, title, detail]) => `
        <div class="slot">
          <time>${day}<br>${time}</time>
          <div>
            <strong>${title}</strong>
            <span>${detail}</span>
            <span>${focus} | ${comfort}</span>
          </div>
        </div>
      `
    )
    .join("")
    : `<div class="slot"><time>Any<br>Flexible</time><div><strong>Supervisor-assisted match</strong><span>No preferred day selected, so the VWO coordinator should suggest a safe first slot.</span></div></div>`;
  matchScore.textContent = `Fit score ${Math.min(97, 70 + visibleSlots.length * 5 + Number(hours))}`;
}

hoursRange.addEventListener("input", () => {
  hoursOut.textContent = `${hoursRange.value} hours`;
});

document.querySelector("#plannerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  renderTimeline(
    Number(hoursRange.value),
    document.querySelector("#focusSelect").value,
    document.querySelector("#comfortSelect").value
  );
});

renderTimeline();

document.querySelectorAll(".workflow-step").forEach((step) => {
  step.addEventListener("click", () => {
    document.querySelectorAll(".workflow-step").forEach((item) => item.classList.remove("active"));
    step.classList.add("active");
    document.querySelector("#workflowDetail").textContent = workflowCopy[step.dataset.stage];
  });
});

document.querySelector("#calendarButton").addEventListener("click", () => {
  const calendar = document.querySelector("#calendarSelect").value;
  const selectedDays = [...document.querySelectorAll(".day-picker input:checked")].map((item) => item.value).join(", ");
  document.querySelector("#calendarNote").textContent = `Prepared ${calendar} sync draft for ${selectedDays || "supervisor-selected days"} with VWO review before publishing.`;
});

const videoSim = document.querySelector("#videoSim");
const sentimentTag = document.querySelector("#sentimentTag");
const aiLine = document.querySelector("#aiLine");
const transcript = document.querySelector("#transcript");
let activeLanguage = "en";
let activeSentiment = "reserved";

function setAiLine() {
  const translated = languageLines[activeLanguage];
  const line = activeLanguage === "en" ? sentimentLines[activeSentiment] : translated.transcript;
  aiLine.textContent = `"${line}"`;
  transcript.innerHTML = `<div><strong>AI:</strong> ${line}</div>`;
}

function scoreReply(reply) {
  const normalizedReply = reply.trim().toLowerCase();
  const coachBox = document.querySelector("#coachBox");
  const hasEmpathy = ["understand", "sounds", "hear", "thank", "okay", "slowly", "comfortable"].some((word) => normalizedReply.includes(word));
  const hasChoice = ["would you", "can i", "prefer", "comfortable", "choice", "okay if"].some((word) => normalizedReply.includes(word));
  const hasSafety = ["supervisor", "staff", "vwo", "help", "support", "unsafe"].some((word) => normalizedReply.includes(word));

  if (!normalizedReply) {
    coachBox.textContent = "Try a quick reply first. The aim is acknowledgement, choice, and a clear route back to VWO staff.";
    return;
  }

  const notes = [];
  notes.push(hasEmpathy ? "Empathy detected." : "Add a warmer acknowledgement.");
  notes.push(hasChoice ? "Autonomy protected." : "Offer a choice before suggesting action.");
  notes.push(hasSafety ? "Escalation path named." : "Mention VWO staff if there are risk signals.");
  notes.push(`Workflow output: transcript and coaching score are ready for supervisor review before the volunteer is assigned.`);
  coachBox.textContent = notes.join(" ");
}

document.querySelectorAll(".language-row .chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".language-row .chip").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeLanguage = button.dataset.lang;
    setAiLine();
  });
});

document.querySelectorAll(".sentiment-controls .chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".sentiment-controls .chip").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeSentiment = button.dataset.sentiment;
    videoSim.dataset.sentiment = activeSentiment;
    sentimentTag.textContent = button.textContent;
    setAiLine();
  });
});

document.querySelectorAll(".quick-replies button").forEach((button) => {
  button.addEventListener("click", () => {
    const reply = button.dataset.reply;
    transcript.insertAdjacentHTML("beforeend", `<div><strong>You:</strong> ${reply}</div>`);
    scoreReply(reply);
    transcript.scrollTop = transcript.scrollHeight;
  });
});

document.querySelector("#recordButton").addEventListener("click", () => {
  const simulatedReply = "I hear you. We can go slowly, and if anything feels unsafe I can ask VWO staff to support us.";
  document.querySelector("#recordStatus").textContent = "Transcribed: " + simulatedReply;
  transcript.insertAdjacentHTML("beforeend", `<div><strong>You:</strong> ${simulatedReply}</div>`);
  scoreReply(simulatedReply);
});

videoSim.dataset.sentiment = activeSentiment;

const chatForm = document.querySelector("#chatForm");
const chatLog = document.querySelector("#chatLog");
const chatInput = document.querySelector("#chatInput");

function botAnswer(question) {
  const q = question.toLowerCase();
  if (q.includes("money") || q.includes("cash") || q.includes("loan")) {
    return "Do not give or receive money. Acknowledge the concern, avoid judgement, and escalate to your VWO supervisor with a short factual note.";
  }
  if (q.includes("health") || q.includes("fall") || q.includes("medicine") || q.includes("abuse")) {
    return "Treat this as a risk signal. Stay calm, record only necessary facts, and contact the VWO escalation point immediately.";
  }
  if (q.includes("privacy") || q.includes("data") || q.includes("photo")) {
    return "Use minimal information. Do not share names, photos, addresses, or medical details outside approved VWO systems.";
  }
  if (q.includes("first") || q.includes("visit")) {
    return "Prepare one goal, one warm opener, and one escalation path. Keep the first interaction simple and let the elder set the pace.";
  }
  return "Start with empathy, keep boundaries clear, and route uncertainty to a supervisor. The safest volunteer action is usually to listen, document briefly, and escalate early.";
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  chatLog.insertAdjacentHTML("beforeend", `<div class="user">${question}</div>`);
  chatLog.insertAdjacentHTML("beforeend", `<div class="bot">${botAnswer(question)}</div>`);
  chatInput.value = "";
  chatLog.scrollTop = chatLog.scrollHeight;
});

document.querySelector("#copySummary").addEventListener("click", () => {
  const checked = [...document.querySelectorAll("#checklist input")].filter((item) => item.checked).length;
  const total = document.querySelectorAll("#checklist input").length;
  document.querySelector("#copyNote").textContent = `Summary prepared with ${checked}/${total} checks complete. Supervisor review recommended before assignment confirmation.`;
});
