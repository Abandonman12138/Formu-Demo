const startDemoButton = document.getElementById("startDemoButton");
const introLayer = document.getElementById("introLayer");
const demoPage = document.getElementById("demoPage");
const generateButton = document.getElementById("generateButton");
const statusPill = document.getElementById("statusPill");
const mixStatus = document.getElementById("mixStatus");
const mixNote = document.getElementById("mixNote");
const showCapsuleVideoButton = document.getElementById("showCapsuleVideoButton");
const videoDemoSection = document.getElementById("videoDemoSection");
const capsuleVideo = document.getElementById("capsuleVideo");
const metricCards = [...document.querySelectorAll(".metric-card")];
const mixItems = [...document.querySelectorAll(".mix-item")];

startDemoButton.addEventListener("click", () => {
  introLayer.classList.add("is-hidden");
  demoPage.classList.remove("is-hidden");
  window.scrollTo({ top: 0, behavior: "instant" });
});

showCapsuleVideoButton.addEventListener("click", async () => {
  videoDemoSection.classList.remove("is-hidden");
  showCapsuleVideoButton.textContent = "Playing Capsule Demo";
  showCapsuleVideoButton.disabled = true;
  videoDemoSection.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    capsuleVideo.currentTime = 0;
    await capsuleVideo.play();
  } catch {
    // Controls remain available if autoplay is blocked.
  }
});

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function roundToFive(value) {
  return Math.round(value / 5) * 5;
}

function roundToNearest(value, step) {
  return Math.round(value / step) * step;
}

function formatDose(dose, unit) {
  if (unit === "mcg") {
    return `${dose.toFixed(1)} ${unit}`;
  }

  return `${dose} ${unit}`;
}

function scaleRange(severity, min, max, step = 1) {
  const normalized = clamp(severity, 0, 1);
  return roundToNearest(min + (max - min) * normalized, step);
}

function computeWidth(dose, minDose, maxDose) {
  if (maxDose <= minDose) {
    return 12;
  }

  return roundToFive(clamp(((dose - minDose) / (maxDose - minDose)) * 100, 10, 95));
}

function generateMetrics() {
  return {
    sleepQuality: randomInt(48, 96),
    heartRate: randomInt(58, 112),
    hrvStress: randomInt(28, 92),
    activityLevel: randomInt(18, 96),
    skinTemperature: Number((Math.round((36 + Math.random() * 1.7) * 10) / 10).toFixed(1)),
    spo2Trend: randomInt(91, 100),
  };
}

function calculateMix(metrics) {
  const lowSpo2Warning = metrics.spo2Trend <= 92;
  const poorSleep = metrics.sleepQuality < 70;
  const highStress = metrics.hrvStress < 42;
  const heavyActivity = metrics.activityLevel >= 75;
  const fatigue = metrics.sleepQuality >= 70 && metrics.activityLevel < 38 && metrics.heartRate > 82;
  const warmTrend = metrics.skinTemperature >= 37.2;
  const lowEndSpo2 = metrics.spo2Trend >= 95 && metrics.spo2Trend <= 96;

  const sleepSeverity = clamp((70 - metrics.sleepQuality) / 20, 0, 1);
  const stressSeverity = clamp((45 - metrics.hrvStress) / 20, 0, 1);
  const activitySeverity = clamp((metrics.activityLevel - 75) / 20, 0, 1);
  const fatigueSeverity = clamp(((85 - metrics.activityLevel) + (metrics.heartRate - 75)) / 50, 0, 1);
  const warmthSeverity = clamp((metrics.skinTemperature - 37.2) / 0.3, 0, 1);
  const spo2Severity = clamp((96 - metrics.spo2Trend) / 4, 0, 1);

  let magnesiumDose = 100;
  let lTheanineDose = 50;
  let vitaminCDose = 80;
  let electrolytesDose = 0;
  let b12Dose = 2.4;
  let coq10Dose = 0;

  const activeConditions = [];

  if (poorSleep) {
    magnesiumDose = Math.max(magnesiumDose, scaleRange(sleepSeverity, 150, 200, 10));
    lTheanineDose = Math.max(lTheanineDose, scaleRange(sleepSeverity, 100, 200, 10));
    vitaminCDose = Math.max(vitaminCDose, 90);
    coq10Dose = Math.max(coq10Dose, 50);
    activeConditions.push("poor sleep");
  }

  if (highStress) {
    magnesiumDose = Math.max(magnesiumDose, scaleRange(stressSeverity, 150, 200, 10));
    lTheanineDose = Math.max(lTheanineDose, 200);
    vitaminCDose = Math.max(vitaminCDose, scaleRange(stressSeverity, 90, 120, 5));
    coq10Dose = Math.max(coq10Dose, scaleRange(stressSeverity, 50, 100, 10));
    activeConditions.push("high stress / low recovery");
  }

  if (heavyActivity) {
    magnesiumDose = Math.max(magnesiumDose, scaleRange(activitySeverity, 100, 200, 10));
    lTheanineDose = Math.max(lTheanineDose, scaleRange(activitySeverity, 0, 100, 10));
    vitaminCDose = Math.max(vitaminCDose, scaleRange(activitySeverity, 90, 120, 5));
    electrolytesDose = Math.max(electrolytesDose, scaleRange(activitySeverity, 300, 700, 50));
    coq10Dose = Math.max(coq10Dose, scaleRange(activitySeverity, 50, 100, 10));
    activeConditions.push("heavy activity / sweating");
  }

  if (fatigue) {
    magnesiumDose = Math.max(magnesiumDose, scaleRange(fatigueSeverity, 100, 150, 10));
    lTheanineDose = Math.max(lTheanineDose, scaleRange(fatigueSeverity, 0, 100, 10));
    b12Dose = Math.max(b12Dose, Number(scaleRange(fatigueSeverity, 2.4, 25, 0.1).toFixed(1)));
    coq10Dose = Math.max(coq10Dose, 100);
    activeConditions.push("fatigue / low energy");
  }

  if (warmTrend) {
    magnesiumDose = Math.max(magnesiumDose, scaleRange(warmthSeverity, 100, 150, 10));
    vitaminCDose = Math.max(vitaminCDose, scaleRange(warmthSeverity, 100, 200, 10));
    electrolytesDose = Math.max(electrolytesDose, scaleRange(warmthSeverity, 100, 250, 10));
    coq10Dose = Math.max(coq10Dose, 50);
    activeConditions.push("slightly warm temperature / body stress");
  }

  if (lowEndSpo2) {
    magnesiumDose = Math.max(magnesiumDose, scaleRange(spo2Severity, 100, 150, 10));
    vitaminCDose = Math.max(vitaminCDose, scaleRange(spo2Severity, 75, 120, 5));
    electrolytesDose = Math.max(electrolytesDose, scaleRange(spo2Severity, 100, 250, 10));
    coq10Dose = Math.max(coq10Dose, 50);
    activeConditions.push("low-end SpO2 trend");
  }

  if (lowSpo2Warning) {
    activeConditions.push("repeated low SpO2");
  }

  magnesiumDose = roundToNearest(magnesiumDose, 10);
  lTheanineDose = roundToNearest(lTheanineDose, 10);
  vitaminCDose = roundToNearest(vitaminCDose, 5);
  electrolytesDose = roundToNearest(electrolytesDose, 10);
  coq10Dose = roundToNearest(coq10Dose, 5);

  const mix = [
    { label: "Magnesium", dose: magnesiumDose, unit: "mg", width: computeWidth(magnesiumDose, 0, 200) },
    { label: "L-Theanine", dose: lTheanineDose, unit: "mg", width: computeWidth(lTheanineDose, 0, 200) },
    { label: "Vitamin C", dose: vitaminCDose, unit: "mg", width: computeWidth(vitaminCDose, 75, 200) },
    { label: "Electrolytes", dose: electrolytesDose, unit: "mg", width: computeWidth(electrolytesDose, 0, 700) },
    { label: "Vitamin B12", dose: b12Dose, unit: "mcg", width: computeWidth(b12Dose, 2.4, 25) },
    { label: "CoQ10", dose: coq10Dose, unit: "mg", width: computeWidth(coq10Dose, 0, 100) },
  ];

  return { mix, flags: { lowSpo2Warning }, activeConditions };
}

function updateMetrics(metrics) {
  const values = [
    `${metrics.sleepQuality}`,
    `${metrics.heartRate}`,
    `${metrics.hrvStress}`,
    `${metrics.activityLevel}`,
    `${metrics.skinTemperature}`,
    `${metrics.spo2Trend}`,
  ];

  metricCards.forEach((card, index) => {
    card.querySelector("strong").textContent = values[index];
  });
}

function updateMix(mix) {
  mixItems.forEach((item, index) => {
    const supplement = mix[index];
    item.querySelector(".mix-copy span").textContent = supplement.label;
    item.querySelector("strong").textContent = formatDose(supplement.dose, supplement.unit);
    item.querySelector(".mix-bar span").style.width = `${supplement.width}%`;
  });
}

function buildSummary(metrics, mix, activeConditions, lowSpo2Warning) {
  const topMix = [...mix].sort((a, b) => b.width - a.width).slice(0, 2);
  const conditionText =
    activeConditions.length > 0
      ? `Triggered conditions: ${activeConditions.join(", ")}.`
      : "Triggered conditions: normal day / balanced data.";

  if (lowSpo2Warning) {
    return `${conditionText} SpO2 trend is ${metrics.spo2Trend}%, so FORMU does not auto-increase supplements from this signal and instead shows a caution to review oxygen status. Baseline support remains ${topMix[0].label} at ${formatDose(topMix[0].dose, topMix[0].unit)} and ${topMix[1].label} at ${formatDose(topMix[1].dose, topMix[1].unit)}.`;
  }

  return `${conditionText} Sleep quality is ${metrics.sleepQuality}, heart rate is ${metrics.heartRate} bpm, HRV/stress is ${metrics.hrvStress}, activity level is ${metrics.activityLevel}, skin temperature is ${metrics.skinTemperature}°C, and SpO2 trend is ${metrics.spo2Trend}%. FORMU converts these inputs into a rule-based supplement estimate led here by ${topMix[0].label} at ${formatDose(topMix[0].dose, topMix[0].unit)} and ${topMix[1].label} at ${formatDose(topMix[1].dose, topMix[1].unit)}.`;
}

generateButton.addEventListener("click", () => {
  const metrics = generateMetrics();
  const { mix, flags, activeConditions } = calculateMix(metrics);

  updateMetrics(metrics);
  updateMix(mix);

  statusPill.textContent = "Live";
  mixStatus.textContent = flags.lowSpo2Warning ? "Medical Review" : "Generated";
  mixNote.textContent = buildSummary(metrics, mix, activeConditions, flags.lowSpo2Warning);
  showCapsuleVideoButton.classList.remove("is-hidden");
  showCapsuleVideoButton.textContent = "Show Capsule Generation";
  showCapsuleVideoButton.disabled = false;
  videoDemoSection.classList.add("is-hidden");
  capsuleVideo.pause();
  capsuleVideo.currentTime = 0;
});
