const fields = {
  amount: document.querySelector("#amount"),
  hours: document.querySelector("#hours"),
  claimers: document.querySelector("#claimers"),
  files: document.querySelector("#files"),
  confidence: document.querySelector("#confidence"),
};

const gates = [...document.querySelectorAll(".gate")];
const scoreValue = document.querySelector("#scoreValue");
const scoreBar = document.querySelector("#scoreBar");
const scoreMessage = document.querySelector("#scoreMessage");
const confidenceLabel = document.querySelector("#confidenceLabel");
const memo = document.querySelector("#memo");
const templateText = document.querySelector("#templateText");
const confidenceNames = ["Very low", "Low", "Medium", "Strong", "Very strong"];

const templates = {
  triage: `Portfolio preview

The full product includes editable Markdown templates for issue triage, PR prep, and bounty queues.

This demo shows the workflow without bundling the paid template files.`,
  pr: `PR body preview

Summary:
- Keep the patch scoped.
- Explain the behavior changed.
- Document testing honestly.

Full template included in the paid buyer package.`,
  queue: `Queue preview

Gold: patch today.
Silver: queue and re-check.
Bronze: skip with a reason.

Full Markdown queue included in the paid buyer package.`
};

function numeric(id) {
  return Number(fields[id].value || 0);
}

function calculateScore() {
  const amount = numeric("amount");
  const hours = Math.max(numeric("hours"), 0.25);
  const claimers = numeric("claimers");
  const files = numeric("files");
  const confidence = numeric("confidence");
  const checkedGates = gates.filter((gate) => gate.checked).length;
  const hourly = amount / hours;

  let score = 30;
  score += Math.min(hourly, 60) * 0.55;
  score += confidence * 8;
  score += checkedGates * 7;
  score -= claimers * 10;
  score -= Math.max(files - 3, 0) * 5;
  score = Math.max(0, Math.min(100, Math.round(score)));

  if (checkedGates < gates.length) {
    score = Math.min(score, 69);
  }

  confidenceLabel.textContent = confidenceNames[confidence - 1];
  scoreValue.textContent = score;
  scoreBar.style.width = `${score}%`;
  scoreMessage.textContent = getMessage(score, hourly, claimers, checkedGates);
  memo.value = buildMemo(score, hourly, checkedGates);
}

function getMessage(score, hourly, claimers, checkedGates) {
  if (checkedGates < gates.length) return "Demo mode: clear every safety gate before coding.";
  if (claimers > 2) return "Competition is heavy. Queue only if the payout is worth it.";
  if (score >= 80) return `Gold lane. Estimated value is $${hourly.toFixed(0)}/hour before platform risk.`;
  if (score >= 60) return "Good candidate. Verify competition before coding.";
  if (score >= 40) return "Silver lane. Plausible, but risk or effort is creeping up.";
  return "Bronze lane. Skip unless new information changes the shape.";
}

function buildMemo(score, hourly, checkedGates) {
  return `Portfolio demo memo

Score: ${score}/100
Implied hourly value: $${hourly.toFixed(2)}
Safety gates cleared: ${checkedGates}/5

This public demo shows the product interaction model.

The paid package includes the complete local app, editable Markdown templates, buyer README, changelog, and usage terms.`;
}

function setTemplate(name) {
  document.querySelectorAll(".template").forEach((button) => {
    button.classList.toggle("active", button.dataset.template === name);
  });
  templateText.textContent = templates[name];
}

Object.values(fields).forEach((field) => field.addEventListener("input", calculateScore));
gates.forEach((gate) => gate.addEventListener("change", calculateScore));

document.querySelector("#copyMemo").addEventListener("click", (event) => {
  const button = event.currentTarget;
  memo.focus();
  memo.select();
  document.execCommand("copy");
  button.textContent = "Copied";
  window.setTimeout(() => {
    button.textContent = "Copy";
  }, 1400);
});

document.querySelectorAll(".template").forEach((button) => {
  button.addEventListener("click", () => setTemplate(button.dataset.template));
});

setTemplate("triage");
calculateScore();
