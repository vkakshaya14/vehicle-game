(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const distanceLabel = document.getElementById("distance");
  const sporesLabel = document.getElementById("spores");
  const scoreLabel = document.getElementById("score");
  const fuelLabel = document.getElementById("fuel");
  const fuelStat = document.getElementById("fuel-stat");
  const fuelHeading = fuelStat.querySelector("span");
  const speedLabel = document.getElementById("speed");
  const studyLabel = document.getElementById("study-status");
  const levelLabel = document.getElementById("level-label");
  const caliperRange = document.getElementById("caliper-range");
  const caliperReading = document.getElementById("caliper-reading");
  const partCounter = document.getElementById("part-counter");
  const partName = document.getElementById("part-name");
  const partDimension = document.getElementById("part-dimension");
  const inspectFeedback = document.getElementById("inspect-feedback");
  const inspectButton = document.getElementById("inspect-part");
  const sortPrompt = document.getElementById("sort-prompt");
  const sortButtons = Array.from(document.querySelectorAll(".sort-lane"));
  const decreaseJawButton = document.getElementById("jaw-decrease");
  const increaseJawButton = document.getElementById("jaw-increase");
  const startCard = document.getElementById("start-card");
  const startButton = document.getElementById("start-button");
  const resumeButton = document.getElementById("resume-button");
  const campaignHighScore = document.getElementById("campaign-high-score");
  const saveProgressStatus = document.getElementById("save-progress-status");
  const completeCard = document.getElementById("complete-card");
  const strandedCard = document.getElementById("stranded-card");
  const completeKicker = document.getElementById("complete-kicker");
  const completeHeading = document.getElementById("complete-heading");
  const completeWord = document.getElementById("complete-word");
  const resultCopy = document.getElementById("result-copy");
  const operatorNameInput = document.getElementById("operator-name");
  const victorySummary = document.getElementById("victory-summary");
  const victoryOperator = document.getElementById("victory-operator");
  const victoryScore = document.getElementById("victory-score");
  const victoryBestScore = document.getElementById("victory-best-score");
  const victoryLevels = document.getElementById("victory-levels");
  const progressionNote = document.getElementById("progression-note");
  const endButtonLabel = document.getElementById("end-button-label");
  const routeChoice = document.getElementById("route-choice");
  const routeChoiceTitle = document.getElementById("route-choice-title");
  const routeChoiceHint = routeChoice.querySelector(".card-hint");
  const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
  const upperStationName = document.getElementById("upper-station-name");
  const upperStationSpec = document.getElementById("upper-station-spec");
  const lowerStationName = document.getElementById("lower-station-name");
  const lowerStationSpec = document.getElementById("lower-station-spec");
  const collisionToast = document.getElementById("collision-toast");
  const workflowStrip = document.getElementById("workflow-strip");
  const workflowCaption = workflowStrip.querySelector(".workflow-caption");
  const workflowSteps = Array.from(workflowStrip.querySelectorAll("[data-workflow-step]"));
  const keys = new Set();
  const touch = { left: false, right: false, jump: false };
  const world = { level: 1, distance: 0, spores: 0, speed: 0, camera: 0, started: false, complete: false, stranded: false, routeChoicePending: false, stationPaused: false };
  const vehicle = { x: 115, y: 0, vy: 0, angle: 0, wheelSpin: 0, onGround: true };
  const levelThemes = [
    { name: "NORTHWOOD", sky: ["#101e27", "#1d3938", "#45634b"], far: "#29483f", near: "#315345" },
    { name: "SPORE CATHEDRAL", sky: ["#20192c", "#40314b", "#725b70"], far: "#40334e", near: "#514365" },
    { name: "ROOTFALL HOLLOW", sky: ["#241d16", "#493b2b", "#806844"], far: "#493b2a", near: "#5e4b31" },
    { name: "LUMENWOOD", sky: ["#101d24", "#24484a", "#57866c"], far: "#31564e", near: "#3c6657" },
    { name: "VERNIER SANCTUM", sky: ["#1b1725", "#352b49", "#725f78"], far: "#403550", near: "#514263" }
  ];
  const fuelBudgetByLevel = [700, 800, 900, 1000, 600];
  const junctionCountByLevel = [3, 3, 3, 3, 5];
  const precisionLevel = levelThemes.length;
  if (fuelBudgetByLevel.length !== levelThemes.length ||
      fuelBudgetByLevel.some((budget, index) => !Number.isSafeInteger(budget) || budget <= 0 ||
        (index > 0 && index < fuelBudgetByLevel.length - 1 && budget <= fuelBudgetByLevel[index - 1])) ||
      fuelBudgetByLevel[precisionLevel - 1] >= fuelBudgetByLevel[precisionLevel - 2]) {
    throw new Error("Levels 1–4 need increasing fuel budgets and the final precision budget must be lower.");
  }
  const routeJunctions = [
    {
      x: 850, stationX: 990, deadEndX: 1110, mergeX: 1190,
      upper: { name: "GILL MEASUREMENT", width: 32.4, tolerance: 0.3, precisionWidth: 34.9 },
      lower: { name: "ROOT GAUGE", width: 47.6, tolerance: 0.4, precisionWidth: 34.8 }
    },
    {
      x: 2200, stationX: 2340, deadEndX: 2460, mergeX: 2540,
      upper: { name: "SPORE CALIPER", width: 41.2, tolerance: 0.3, precisionWidth: 35.1 },
      lower: { name: "CAP BEARING", width: 28.4, tolerance: 0.2, precisionWidth: 35.2 }
    },
    {
      x: 3550, stationX: 3690, deadEndX: 3810, mergeX: 3890,
      upper: { name: "GLOW CORE", width: 55.1, tolerance: 0.4, precisionWidth: 45.1 },
      lower: { name: "MYCELIUM HUB", width: 36.7, tolerance: 0.2, precisionWidth: 44.9 }
    },
    {
      x: 4050, stationX: 4190, deadEndX: 4310, mergeX: 4390,
      upper: { name: "LUMEN RING", width: 39.5, tolerance: 0.3, precisionWidth: 45.3 },
      lower: { name: "GLOW BEARING", width: 31.8, tolerance: 0.3, precisionWidth: 45.2 }
    },
    {
      x: 4550, stationX: 4690, deadEndX: 4810, mergeX: 4890,
      upper: { name: "VERNIER HUB", width: 43.6, tolerance: 0.3, precisionWidth: 44.9 },
      lower: { name: "SPORE RACE", width: 27.5, tolerance: 0.3, precisionWidth: 44.8 }
    }
  ];
  if (junctionCountByLevel.length !== levelThemes.length ||
      junctionCountByLevel.some((count) => !Number.isSafeInteger(count) || count <= 0 || count > routeJunctions.length)) {
    throw new Error("Each level must reference a valid number of route junctions.");
  }
  let parts = [];
  const caliper = { opening: 24, dragging: false, measured: false };
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastTime = 0;
  let jumpWasDown = false;
  let audioContext = null;
  let soundOn = false;
  let partIndex = 0;
  let routeIndex = 0;
  let activeRoute = null;
  let acceptedParts = 0;
  let rejectedParts = 0;
  let exactMatches = 0;
  let sortedCorrect = 0;
  let sortedIncorrect = 0;
  let score = 0;
  let awaitingSort = false;
  let progressionTimer = null;
  let collisionTimer = null;
  let fuelCapacity = fuelBudgetByLevel[world.level - 1];
  let fuelRemaining = fuelCapacity;
  let levelStartScore = 0;
  let levelStartSpores = 0;
  const rootHazards = [{ x: 1570, hit: false }, { x: 2930, hit: false }, { x: 5000, hit: false }];
  const awakenedDeadEnds = new Set();
  const collected = new Set();
  const decor = [];
  const saveKey = "mycelium-caliper-progress-v1";
  let saveUnavailable = false;
  const savedProgress = loadSavedProgress();
  if (savedProgress.operatorName) operatorNameInput.value = savedProgress.operatorName;

  function loadSavedProgress() {
    const emptySave = {
      version: 1,
      operatorName: "",
      highScore: 0,
      completedLevels: 0,
      checkpoint: null,
      lastRun: null
    };
    try {
      const serialized = window.localStorage.getItem(saveKey);
      if (!serialized) return emptySave;
      const data = JSON.parse(serialized);
      if (!data || data.version !== 1 || typeof data.operatorName !== "string" ||
          !Number.isSafeInteger(data.highScore) || data.highScore < 0 ||
          !Number.isSafeInteger(data.completedLevels) || data.completedLevels < 0 ||
          data.completedLevels > levelThemes.length) {
        throw new Error("Saved campaign data has an invalid format.");
      }
      if (data.checkpoint !== null &&
          (!data.checkpoint || !Number.isSafeInteger(data.checkpoint.level) ||
            data.checkpoint.level < 1 || data.checkpoint.level > levelThemes.length ||
            !Number.isSafeInteger(data.checkpoint.score) ||
            !Number.isSafeInteger(data.checkpoint.spores) || data.checkpoint.spores < 0 ||
            typeof data.checkpoint.operatorName !== "string")) {
        throw new Error("Saved campaign checkpoint is invalid.");
      }
      if (data.lastRun !== null &&
          (!data.lastRun || !Number.isSafeInteger(data.lastRun.score) ||
            !Number.isSafeInteger(data.lastRun.completedLevels) ||
            !Number.isSafeInteger(data.lastRun.spores) || data.lastRun.spores < 0)) {
        throw new Error("Saved campaign summary is invalid.");
      }
      return {
        version: 1,
        operatorName: data.operatorName.slice(0, 24),
        highScore: data.highScore,
        completedLevels: data.completedLevels,
        checkpoint: data.checkpoint,
        lastRun: data.lastRun
      };
    } catch (error) {
      saveUnavailable = true;
      console.warn("Could not load local Mycelium Caliper progress.", error);
      return emptySave;
    }
  }

  function currentOperatorName() {
    return operatorNameInput.value.trim().slice(0, 24) || "Field Operator";
  }

  function updateSaveOverview() {
    campaignHighScore.textContent = savedProgress.highScore.toLocaleString("en-US");
    if (saveUnavailable) {
      saveProgressStatus.hidden = false;
      saveProgressStatus.textContent = "LOCAL SAVE UNAVAILABLE";
      resumeButton.hidden = true;
      startCard.classList.remove("has-checkpoint");
      return;
    }
    const checkpoint = savedProgress.checkpoint;
    if (checkpoint) {
      saveProgressStatus.hidden = false;
      saveProgressStatus.textContent = `LEVEL ${checkpoint.level} · ${savedProgress.completedLevels}/${levelThemes.length} CLEARED`;
      resumeButton.hidden = false;
      resumeButton.textContent = `RESUME LEVEL ${checkpoint.level}`;
      startCard.classList.add("has-checkpoint");
    } else if (savedProgress.lastRun) {
      saveProgressStatus.hidden = false;
      saveProgressStatus.textContent = `LAST RUN · ${savedProgress.lastRun.completedLevels}/${levelThemes.length} LEVELS`;
      resumeButton.hidden = true;
      startCard.classList.remove("has-checkpoint");
    } else {
      saveProgressStatus.hidden = true;
      resumeButton.hidden = true;
      startCard.classList.remove("has-checkpoint");
    }
  }

  function persistProgress() {
    try {
      window.localStorage.setItem(saveKey, JSON.stringify(savedProgress));
      saveUnavailable = false;
    } catch (error) {
      saveUnavailable = true;
      console.warn("Could not save local Mycelium Caliper progress.", error);
    }
    updateSaveOverview();
  }

  function saveCampaignCheckpoint(level, campaignScore, spores) {
    savedProgress.operatorName = currentOperatorName();
    savedProgress.checkpoint = {
      level,
      score: campaignScore,
      spores,
      operatorName: savedProgress.operatorName
    };
    persistProgress();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    buildDecor();
  }

  function createStationPart(part, level) {
    return {
      name: part.name,
      width: level === precisionLevel ? part.precisionWidth : part.width,
      tolerance: Math.max(0.1, Math.round((part.tolerance - (level - 1) * 0.1) * 10) / 10)
    };
  }

  function currentJunctionCount() {
    return junctionCountByLevel[world.level - 1];
  }

  function updateLevelLabel() {
    const theme = levelThemes[world.level - 1];
    levelLabel.textContent = `${theme.name} // LEVEL ${world.level}`;
  }

  function terrain(x) {
    const h = height;
    const baseline = h * 0.77;
    return baseline + Math.sin(x * 0.007) * 19 + Math.sin(x * 0.015 + 1.5) * 11 +
      Math.sin(x * 0.0022 + 2) * 24 + Math.sin(x * 0.031) * 4;
  }

  function buildDecor() {
    decor.length = 0;
    const count = Math.ceil(width / 32) + 60;
    for (let i = 0; i < count; i++) {
      const x = i * 37 + ((i * 29) % 17);
      const hash = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1;
      decor.push({ x, size: 3 + hash * 9, type: hash > 0.73 ? "mushroom" : "grass", color: hash > 0.5 ? "#91b078" : "#6f967b" });
    }
  }

  function drawBackground() {
    const theme = levelThemes[world.level - 1];
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, theme.sky[0]);
    sky.addColorStop(0.52, theme.sky[1]);
    sky.addColorStop(1, theme.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const haze = ctx.createRadialGradient(width * 0.55, height * 0.58, 4, width * 0.55, height * 0.58, width * 0.7);
    haze.addColorStop(0, "rgba(147, 195, 128, .15)");
    haze.addColorStop(1, "rgba(147, 195, 128, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#111c24";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height * 0.13);
    for (let x = width; x >= 0; x -= 12) {
      const edge = height * (0.16 + Math.sin(x * 0.012) * 0.025 + Math.sin(x * 0.037) * 0.012);
      ctx.lineTo(x, edge);
    }
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 12; i++) {
      const x = ((i * 97 - world.camera * 0.12) % (width + 100) + width + 100) % (width + 100) - 50;
      const length = 12 + (i * 17) % 33;
      ctx.fillStyle = "#17262b";
      ctx.beginPath();
      ctx.moveTo(x - 5, 0);
      ctx.lineTo(x + 5, 0);
      ctx.lineTo(x, length);
      ctx.closePath();
      ctx.fill();
    }

    drawHyphae();
    drawFungalLayer(0.16, height * 0.68, theme.far, 55, 0.48);
    drawFungalLayer(0.32, height * 0.76, theme.near, 38, 0.78);
  }

  function drawHyphae() {
    ctx.save();
    ctx.strokeStyle = "rgba(175, 216, 158, .18)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 19; i++) {
      const startX = ((i * 89 - world.camera * 0.22) % (width + 180) + width + 180) % (width + 180) - 90;
      const startY = height * (0.25 + (i * 23 % 48) / 100);
      const reach = 38 + (i * 31 % 85);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(startX + reach * 0.22, startY - 22, startX + reach * 0.38, startY + 24, startX + reach * 0.55, startY + 2);
      ctx.bezierCurveTo(startX + reach * 0.72, startY - 20, startX + reach * 0.82, startY + 20, startX + reach, startY - 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(startX + reach * 0.55, startY + 2);
      ctx.quadraticCurveTo(startX + reach * 0.63, startY + 23, startX + reach * 0.77, startY + 29);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFungalLayer(parallax, baseline, color, spacing, glow) {
    const offset = -(world.camera * parallax) % spacing;
    const shimmerTime = performance.now() * 0.0016;
    for (let x = offset - spacing; x < width + spacing; x += spacing) {
      const seed = Math.abs(Math.sin((x + world.camera * parallax) * 0.17));
      const stemHeight = baseline * (0.19 + seed * 0.2);
      const capWidth = spacing * (0.18 + seed * 0.17);
      const capY = baseline - stemHeight;
      const stemX = x + spacing * 0.5;
      const glowPulse = 0.82 + Math.sin(shimmerTime + seed * 8) * 0.18;
      ctx.globalAlpha = (0.55 + seed * 0.36) * glowPulse;
      ctx.fillStyle = color;
      ctx.fillRect(stemX - 2, capY, 4, stemHeight);
      const aura = ctx.createRadialGradient(stemX, capY, 1, stemX, capY, capWidth * 1.7);
      aura.addColorStop(0, `rgba(183, 224, 143, ${glow * 0.36 * glowPulse})`);
      aura.addColorStop(1, "rgba(183, 224, 143, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(stemX, capY, capWidth * 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = seed > 0.52 ? "#9dbb75" : "#b0a46b";
      ctx.beginPath();
      ctx.ellipse(stemX, capY, capWidth, Math.max(4, capWidth * 0.43), 0, Math.PI, 0);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawGround() {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 8; x += 8) {
      ctx.lineTo(x, terrain(x + world.camera));
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    const soil = ctx.createLinearGradient(0, height * 0.74, 0, height);
    soil.addColorStop(0, "#728b5f");
    soil.addColorStop(0.07, "#4c6247");
    soil.addColorStop(1, "#263c36");
    ctx.fillStyle = soil;
    ctx.fill();
    ctx.beginPath();
    for (let x = 0; x <= width + 8; x += 8) {
      const y = terrain(x + world.camera);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#b1c07a";
    ctx.lineWidth = 2;
    ctx.stroke();

    const glowTime = performance.now() * 0.0018;
    decor.forEach((item) => {
      const sx = ((item.x - world.camera * 0.9) % (width + 120) + width + 120) % (width + 120) - 55;
      const sy = terrain(item.x) - 2;
      if (item.type === "mushroom") {
        const capY = sy - item.size * 1.2;
        const pulse = 0.76 + Math.sin(glowTime + item.x * 0.025) * 0.18;
        const aura = ctx.createRadialGradient(sx, capY, 1, sx, capY, item.size * 3.2);
        aura.addColorStop(0, `rgba(189, 225, 147, ${pulse * 0.34})`);
        aura.addColorStop(1, "rgba(189, 225, 147, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(sx, capY, item.size * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(224, 232, 197, .76)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, capY);
        ctx.stroke();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = "#d7d4aa";
        ctx.fillRect(sx - 1, capY, 2, sy - capY);
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.ellipse(sx, capY, item.size * 0.9, item.size * 0.48, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = `rgba(238, 241, 197, ${pulse * 0.8})`;
        ctx.beginPath();
        ctx.arc(sx - item.size * 0.27, capY - 1, Math.max(0.8, item.size * 0.11), 0, Math.PI * 2);
        ctx.arc(sx + item.size * 0.3, capY - 1, Math.max(0.6, item.size * 0.08), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - item.size * 0.45, sy - item.size);
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + item.size * 0.65, sy - item.size * 0.8);
        ctx.stroke();
      }
    });
  }

  function drawTravelPaths() {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const tracePath = (pointAt, startWorld, endWorld) => {
      ctx.beginPath();
      for (let worldX = startWorld; worldX <= endWorld; worldX += 8) {
        const screenX = worldX - world.camera;
        const screenY = pointAt(worldX);
        if (worldX === startWorld) ctx.moveTo(screenX, screenY);
        else ctx.lineTo(screenX, screenY);
      }
      ctx.lineTo(endWorld - world.camera, pointAt(endWorld));
    };
    const traceMainPath = () => {
      ctx.beginPath();
      for (let x = 0; x <= width + 6; x += 6) {
        const y = terrain(x + world.camera) - 1;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    };
    traceMainPath();
    ctx.strokeStyle = "rgba(109, 212, 139, .32)";
    ctx.lineWidth = 11;
    ctx.shadowColor = "#80e39c";
    ctx.shadowBlur = 17;
    ctx.stroke();
    traceMainPath();
    ctx.strokeStyle = "rgba(169, 224, 146, .78)";
    ctx.lineWidth = 4;
    ctx.shadowBlur = 5;
    ctx.stroke();
    traceMainPath();
    ctx.strokeStyle = "rgba(224, 240, 174, .9)";
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    ctx.stroke();

    routeJunctions.forEach((junction, junctionIndex) => {
      if (junctionIndex >= currentJunctionCount()) return;
      if (junction.mergeX < world.camera - 20 || junction.x > world.camera + width + 20) return;
      ["upper", "lower", "deadend"].forEach((side) => {
        const color = side === "upper" ? "#a8ebba" : side === "lower" ? "#e1c684" : "#c8abed";
        const pathEnd = side === "deadend" ? junction.deadEndX : junction.mergeX;
        const traceBranch = () => tracePath(
          (worldX) => branchSurfaceY(junction, side, worldX) - 2,
          junction.x,
          pathEnd
        );
        traceBranch();
        ctx.strokeStyle = side === "upper" ? "rgba(131, 224, 169, .28)"
          : side === "lower" ? "rgba(225, 191, 121, .26)" : "rgba(200, 171, 237, .28)";
        ctx.lineWidth = 8;
        ctx.shadowColor = color;
        ctx.shadowBlur = 11;
        ctx.stroke();
        traceBranch();
        ctx.strokeStyle = color;
        ctx.lineWidth = activeRoute && activeRoute.junctionIndex === junctionIndex && activeRoute.side === side ? 3 : 1.8;
        ctx.shadowBlur = 4;
        ctx.stroke();

        const stationWorldX = side === "deadend" ? junction.deadEndX : junction.stationX;
        const stationX = stationWorldX - world.camera;
        const stationY = branchSurfaceY(junction, side, stationWorldX);
        if (stationX >= -35 && stationX <= width + 35) {
          ctx.fillStyle = "rgba(21, 34, 29, .92)";
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(stationX - 22, stationY - 31, 44, 17, 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = "6px monospace";
          ctx.textAlign = "center";
          ctx.fillText(side === "deadend" ? "DEAD END" : side === "upper" ? "UPPER" : "LOWER", stationX, stationY - 20);
          ctx.beginPath();
          ctx.moveTo(stationX, stationY - 14);
          ctx.lineTo(stationX, stationY - 4);
          ctx.stroke();
          if (side === "deadend") {
            const awake = awakenedDeadEnds.has(`${world.level}-${junctionIndex}`);
            ctx.fillStyle = awake ? "#e5f3aa" : "#7c765f";
            ctx.shadowColor = awake ? "#d4f69b" : "#b9a87d";
            ctx.shadowBlur = awake ? 13 : 3;
            for (let i = -1; i <= 1; i++) {
              ctx.beginPath();
              ctx.arc(stationX + i * 5, stationY - 7 - (i === 0 ? 3 : 0), 3, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.shadowBlur = 0;
          }
        }
      });

      const startX = junction.x - world.camera;
      const mergeX = junction.mergeX - world.camera;
      const deadEndScreenX = junction.deadEndX - world.camera;
      for (const x of [startX, mergeX]) {
        if (x < -10 || x > width + 10) continue;
        ctx.beginPath();
        ctx.fillStyle = "#d7edaa";
        ctx.shadowColor = "#a8f3ab";
        ctx.shadowBlur = 12;
        ctx.arc(x, terrain(x + world.camera) - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (deadEndScreenX >= -10 && deadEndScreenX <= width + 10) {
        ctx.beginPath();
        ctx.fillStyle = "#c8abed";
        ctx.shadowColor = "#c8abed";
        ctx.shadowBlur = 12;
        ctx.arc(deadEndScreenX, branchSurfaceY(junction, "deadend", junction.deadEndX) - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    ctx.restore();
  }

  function branchSurfaceY(junction, side, worldX) {
    const deadEnd = side === "deadend";
    const routeEnd = deadEnd ? junction.deadEndX : junction.mergeX;
    const progress = (worldX - junction.x) / (routeEnd - junction.x);
    if (progress <= 0 || progress >= 1 && !deadEnd) return terrain(worldX);
    const blend = deadEnd
      ? Math.min(1, progress / 0.24)
      : progress < 0.22 ? progress / 0.22 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
    const eased = blend * blend * (3 - 2 * blend);
    const lift = deadEnd ? 92 : side === "upper" ? 70 : 38;
    return terrain(worldX) - lift * eased;
  }

  function travelSurface(worldX) {
    if (activeRoute) {
      const junction = routeJunctions[activeRoute.junctionIndex];
      return branchSurfaceY(junction, activeRoute.side, worldX);
    }
    return terrain(worldX);
  }

  function drawRootHazards() {
    rootHazards.forEach((hazard) => {
      const screenX = hazard.x - world.camera;
      if (screenX < -30 || screenX > width + 30) return;
      const surfaceY = terrain(hazard.x);
      ctx.fillStyle = hazard.hit ? "#3d4e41" : "#64513a";
      ctx.strokeStyle = hazard.hit ? "#788b68" : "#b9a06d";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(screenX - 15, surfaceY);
      ctx.lineTo(screenX - 10, surfaceY - 15);
      ctx.lineTo(screenX - 4, surfaceY - 10);
      ctx.lineTo(screenX + 2, surfaceY - 25);
      ctx.lineTo(screenX + 7, surfaceY - 11);
      ctx.lineTo(screenX + 13, surfaceY - 17);
      ctx.lineTo(screenX + 16, surfaceY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  function vehicleBounds() {
    return {
      left: vehicle.x - 24,
      right: vehicle.x + 24,
      top: vehicle.y - 31,
      bottom: vehicle.y + 3
    };
  }

  function intersects(first, second) {
    return first.left < second.right && first.right > second.left &&
      first.top < second.bottom && first.bottom > second.top;
  }

  function showCollisionToast(message) {
    collisionToast.textContent = message;
    collisionToast.hidden = false;
    if (collisionTimer !== null) window.clearTimeout(collisionTimer);
    collisionTimer = window.setTimeout(() => {
      collisionToast.hidden = true;
      collisionTimer = null;
    }, 1800);
  }

  function resetHazardState() {
    rootHazards.forEach((hazard) => { hazard.hit = false; });
    awakenedDeadEnds.clear();
    collisionToast.hidden = true;
    if (collisionTimer !== null) {
      window.clearTimeout(collisionTimer);
      collisionTimer = null;
    }
  }

  function checkRootCollisions() {
    const bounds = vehicleBounds();
    for (const hazard of rootHazards) {
      if (hazard.hit) continue;
      const surfaceY = terrain(hazard.x);
      const hazardBounds = {
        left: hazard.x - 14,
        right: hazard.x + 14,
        top: surfaceY - 24,
        bottom: surfaceY - 4
      };
      if (!intersects(bounds, hazardBounds)) continue;
      hazard.hit = true;
      world.speed = Math.sign(world.speed) * Math.min(Math.abs(world.speed), 28);
      updateScore(-35);
      showCollisionToast("ROOT IMPACT · -35");
      playTone(150, 0.2);
    }
  }

  function wakeDormantSpore(junction) {
    const surfaceY = branchSurfaceY(junction, "deadend", junction.deadEndX);
    const sporeBounds = {
      left: junction.deadEndX - 13,
      right: junction.deadEndX + 13,
      top: surfaceY - 30,
      bottom: surfaceY - 5
    };
    if (!intersects(vehicleBounds(), sporeBounds)) return false;
    const cacheKey = `${world.level}-${activeRoute.junctionIndex}`;
    if (awakenedDeadEnds.has(cacheKey)) return true;
    awakenedDeadEnds.add(cacheKey);
    world.spores += 3;
    updateScore(75);
    showCollisionToast("DORMANT SPORE AWAKENED · +3 SPORES · +75");
    playTone(830, 0.18);
    return true;
  }

  function sporePosition(index) {
    const x = 420 + index * 310;
    return { x, y: travelSurface(x) - 48 - Math.sin(index * 3.2) * 12 };
  }

  function drawSpores() {
    const first = Math.max(0, Math.floor((world.camera - 500) / 310));
    for (let i = first; i < first + 9; i++) {
      if (collected.has(i)) continue;
      const spore = sporePosition(i);
      const sx = spore.x - world.camera;
      if (sx < -30 || sx > width + 30) continue;
      const bob = Math.sin(performance.now() * 0.003 + i) * 4;
      ctx.save();
      ctx.translate(sx, spore.y + bob);
      ctx.shadowColor = "#d9e99b";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#d7eaa0";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(225, 239, 176, .78)";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawVehicle() {
    const screenX = vehicle.x - world.camera;
    const surface = travelSurface(vehicle.x);
    const groundedY = surface - 3;
    const speedFactor = Math.min(1, Math.abs(world.speed) / 150);
    const suspension = vehicle.onGround ? Math.sin(vehicle.wheelSpin * 2.2) * 1.25 * speedFactor : 0;
    const carY = (vehicle.y || groundedY) + suspension;
    const antennaSway = Math.sin(performance.now() * 0.006) * speedFactor * 2;
    ctx.save();
    ctx.translate(screenX, carY);
    ctx.rotate(vehicle.angle + (vehicle.onGround ? Math.sin(vehicle.wheelSpin * 0.55) * speedFactor * 0.025 : 0));

    const headlightGlow = ctx.createRadialGradient(19, -14, 1, 48, -14, 48);
    headlightGlow.addColorStop(0, `rgba(220, 242, 176, ${0.2 + speedFactor * 0.22})`);
    headlightGlow.addColorStop(1, "rgba(220, 242, 176, 0)");
    ctx.fillStyle = headlightGlow;
    ctx.beginPath();
    ctx.ellipse(46, -14, 48, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    if (speedFactor > 0.08 && vehicle.onGround) {
      const trailTime = performance.now() * 0.025;
      for (let i = 0; i < 3; i++) {
        const drift = (trailTime + i * 11) % 30;
        ctx.globalAlpha = (1 - drift / 30) * speedFactor * 0.65;
        ctx.fillStyle = "#c3e89b";
        ctx.beginPath();
        ctx.arc(-25 - drift, -7 - Math.sin(trailTime * 0.4 + i) * 5, 1.2 + (i % 2) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = "#dce6cc";
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(-20, -15);
    ctx.lineTo(-20, -25);
    ctx.lineTo(20, -25);
    ctx.lineTo(20, -15);
    ctx.stroke();
    ctx.fillStyle = "#c7d99a";
    ctx.fillRect(-23, -27, 5, 4);
    ctx.fillRect(18, -27, 5, 4);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#d3a969";
    ctx.beginPath();
    ctx.moveTo(-24, -8);
    ctx.lineTo(-19, -21);
    ctx.quadraticCurveTo(0, -28, 19, -19);
    ctx.lineTo(25, -8);
    ctx.quadraticCurveTo(0, -2, -24, -8);
    ctx.fill();
    ctx.fillStyle = "#31473c";
    ctx.fillRect(-13, -19, 12, 8);
    ctx.fillStyle = "#d9e8b3";
    ctx.fillRect(12, -16, 7, 3);
    ctx.fillStyle = "#7c684b";
    ctx.fillRect(-7, -8, 16, 4);

    for (const wheelX of [-15, 15]) {
      ctx.strokeStyle = "#889b7c";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wheelX * 0.78, -11);
      ctx.lineTo(wheelX, -5);
      ctx.stroke();
      ctx.save();
      ctx.translate(wheelX, -5);
      ctx.rotate(vehicle.wheelSpin);
      ctx.fillStyle = "#1b2522";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#9dad86";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#d0d6b2";
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(208, 219, 181, .82)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 4);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = "#e9d899";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-5, -18);
    ctx.lineTo(-2 + antennaSway * 0.35, -31);
    ctx.lineTo(4 + antennaSway, -31);
    ctx.lineTo(7, -18);
    ctx.stroke();
    ctx.fillStyle = "#d7f0a0";
    ctx.shadowColor = "#c5f08d";
    ctx.shadowBlur = 8 + speedFactor * 5;
    ctx.beginPath();
    ctx.arc(4 + antennaSway, -31, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function drawCaliper() {
    if (!world.started) return;
    const compact = width < 480;
    const part = currentPart();
    const panelWidth = compact ? 166 : 198;
    const x = width - panelWidth - 12;
    const y = compact ? 12 : height * 0.29;
    const scaleStart = x + 12;
    const scaleEnd = x + panelWidth - 12;
    const scaleWidth = scaleEnd - scaleStart;
    const span = caliperSpan(caliper.opening, scaleWidth);
    const movableJaw = scaleStart + span;
    const specimenSpan = part ? caliperSpan(part.width, scaleWidth) : 0;
    const exactMatch = part !== null && isExactMatch(part);
    const isAligned = part !== null && isWithinTolerance(part);
    const measurementStatus = exactMatch ? "EXACT MATCH" : isAligned ? "IN TOLERANCE"
      : part ? "OUT OF SPEC" : world.routeChoicePending ? "CHOOSE ROUTE"
      : activeRoute ? activeRoute.side === "deadend" ? "SPORE COVE" : "STATION AHEAD"
        : routeIndex < currentJunctionCount() ? "NEXT JUNCTION" : "ROUTES CLEARED";
    const stationLabel = part ? `${part.name} ±${part.tolerance.toFixed(1)} MM`
      : activeRoute ? activeRoute.side === "deadend" ? "DORMANT SPORE COVE" : activeRoute.station.name
        : world.routeChoicePending ? "CHOOSE A ROUTE"
        : routeIndex < currentJunctionCount() ? `JUNCTION ${routeIndex + 1} / ${currentJunctionCount()}` : "ROUTE NETWORK CLEARED";

    ctx.save();
    ctx.fillStyle = "rgba(18, 31, 29, .91)";
    ctx.strokeStyle = "rgba(207, 222, 185, .42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, panelWidth, 104, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a7c77c";
    ctx.font = "8px monospace";
    ctx.textAlign = "left";
    ctx.fillText("VERNIER // 0.1 MM", x + 12, y + 15);
    ctx.fillStyle = "#e5ecd9";
    ctx.font = "17px monospace";
    ctx.fillText(`${caliper.opening.toFixed(1)} mm`, x + 12, y + 36);
    ctx.fillStyle = exactMatch ? "#e8d99a" : isAligned ? "#c9e89d" : "#84958a";
    ctx.font = "7px monospace";
    ctx.textAlign = "right";
    ctx.fillText(measurementStatus, x + panelWidth - 11, y + 35);

    ctx.strokeStyle = "rgba(204, 220, 189, .62)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(scaleStart, y + 61);
    ctx.lineTo(scaleEnd, y + 61);
    ctx.stroke();

    for (let mm = 0; mm <= 70; mm++) {
      const tickX = scaleStart + scaleWidth * mm / 70;
      ctx.beginPath();
      ctx.moveTo(tickX, y + 61);
      ctx.lineTo(tickX, y + (mm % 10 === 0 ? 68 : mm % 5 === 0 ? 66 : 63));
      ctx.stroke();
      if (mm % 10 === 0) {
        ctx.fillStyle = "#9dad9b";
        ctx.font = "6px monospace";
        ctx.textAlign = "center";
        ctx.fillText(String(mm), tickX, y + 77);
      }
    }

    ctx.strokeStyle = exactMatch ? "#e8d99a" : isAligned ? "#d9f0a4" : "#c1d0b9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scaleStart, y + 49);
    ctx.lineTo(scaleStart, y + 61);
    ctx.lineTo(scaleStart + 5, y + 61);
    ctx.moveTo(movableJaw, y + 49);
    ctx.lineTo(movableJaw, y + 61);
    ctx.lineTo(movableJaw - 5, y + 61);
    ctx.stroke();

    if (part) {
      const capCenter = scaleStart + specimenSpan / 2;
      ctx.fillStyle = exactMatch ? "#e8d99a" : isAligned ? "#a9cf86" : "#b9c998";
      ctx.beginPath();
      ctx.ellipse(capCenter, y + 56, specimenSpan / 2, 5, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#e5d9af";
      ctx.fillRect(capCenter - 1, y + 56, 2, 4);
    }

    ctx.fillStyle = isAligned ? "#c9e89d" : "#89978c";
    ctx.font = "7px monospace";
    ctx.textAlign = "left";
    ctx.fillText(stationLabel, x + 12, y + 93);

    ctx.fillStyle = "#d7e5c8";
    ctx.beginPath();
    ctx.roundRect(movableJaw - 5, y + 47, 10, 27, 2);
    ctx.fill();
    ctx.fillStyle = "#48604d";
    ctx.fillRect(movableJaw - 2, y + 51, 4, 10);
    const vernierLength = scaleWidth * 9 / 70;
    const vernierStart = movableJaw - vernierLength;
    ctx.fillStyle = "#d7e5c8";
    ctx.fillRect(vernierStart, y + 43, vernierLength, 8);
    ctx.strokeStyle = "#526650";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const tickX = vernierStart + vernierLength * i / 10;
      ctx.beginPath();
      ctx.moveTo(tickX, y + 43);
      ctx.lineTo(tickX, y + (i % 5 === 0 ? 50 : 47));
      ctx.stroke();
    }
    ctx.restore();
  }

  function caliperSpan(mm, scaleWidth) {
    return scaleWidth * mm / 70;
  }

  function currentPart() {
    return parts[partIndex] || null;
  }

  function showRouteChoice() {
    const junction = routeJunctions[routeIndex];
    if (!junction || routeIndex >= currentJunctionCount()) return;
    world.routeChoicePending = true;
    world.speed = 0;
    vehicle.x = junction.x;
    vehicle.y = terrain(vehicle.x) - 3;
    vehicle.vy = 0;
    vehicle.onGround = true;
    world.camera = Math.max(0, vehicle.x - width * 0.31);
    routeChoiceTitle.textContent = world.level === precisionLevel
      ? `PRECISION TRIAL · PART ${String(routeIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`
      : `BRANCH JUNCTION ${String(routeIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`;
    const upper = createStationPart(junction.upper, world.level);
    const lower = createStationPart(junction.lower, world.level);
    upperStationName.textContent = upper.name;
    upperStationSpec.textContent = `${upper.width.toFixed(1)} ± ${upper.tolerance.toFixed(1)} MM`;
    lowerStationName.textContent = lower.name;
    lowerStationSpec.textContent = `${lower.width.toFixed(1)} ± ${lower.tolerance.toFixed(1)} MM`;
    routeButtons.forEach((button) => {
      button.disabled = world.level === precisionLevel && button.dataset.route === "deadend";
    });
    const deadEndOption = routeChoice.querySelector('[data-route="deadend"] small:last-child');
    if (deadEndOption) {
      deadEndOption.textContent = world.level === precisionLevel
        ? "FIVE REQUIRED · NO DETOURS" : "+3 SPORES · BACKTRACK";
    }
    routeChoiceHint.innerHTML = world.level === precisionLevel
      ? "SELECT <kbd>←</kbd><kbd>↑</kbd> UPPER OR <kbd>→</kbd><kbd>↓</kbd> LOWER · NO DETOURS"
      : "STEER <kbd>←</kbd><kbd>↑</kbd> UPPER · <kbd>→</kbd><kbd>↓</kbd> LOWER · <kbd>E</kbd> DEAD END";
    routeChoice.hidden = false;
    updatePartDisplay();
  }

  function chooseRoute(side) {
    if (!world.routeChoicePending) return;
    const junction = routeJunctions[routeIndex];
    if (!junction || routeIndex >= currentJunctionCount() ||
        (world.level === precisionLevel && side === "deadend") ||
        (side !== "deadend" && !junction[side])) return;
    activeRoute = {
      junctionIndex: routeIndex,
      side,
      station: side === "deadend" ? null : createStationPart(junction[side], world.level),
      deadEndReached: false,
      stationComplete: false
    };
    world.routeChoicePending = false;
    routeChoice.hidden = true;
    world.speed = 85;
    updatePartDisplay(side === "deadend"
      ? "DEAD END SELECTED · SPORE COVE AHEAD"
      : `${side.toUpperCase()} ROUTE SELECTED · STATION AHEAD`);
    playTone(side === "upper" ? 580 : side === "lower" ? 420 : 760, 0.12);
  }

  function resumeFromStation() {
    if (!world.stationPaused) return;
    world.stationPaused = false;
    if (activeRoute) activeRoute.stationComplete = true;
    world.speed = Math.max(world.speed, 65);
  }

  function isWithinTolerance(part) {
    const differenceTenths = Math.abs(Math.round(caliper.opening * 10) - Math.round(part.width * 10));
    return differenceTenths <= Math.round(part.tolerance * 10);
  }

  function isExactMatch(part) {
    return Math.round(caliper.opening * 10) === Math.round(part.width * 10);
  }

  function binForWidth(mm) {
    if (mm <= 35) return "small";
    if (mm <= 45) return "medium";
    return "large";
  }

  function updateScore(points) {
    score += points;
    scoreLabel.textContent = score < 0
      ? `-${String(Math.abs(score)).padStart(3, "0")}`
      : String(score).padStart(4, "0");
  }

  function updateFuelDisplay() {
    const displayedFuel = Math.ceil(fuelRemaining);
    fuelHeading.textContent = world.level === precisionLevel ? "MOVE LIMIT" : "FUEL";
    fuelLabel.innerHTML = `${String(displayedFuel).padStart(3, "0")} <small>M</small>`;
    fuelStat.classList.toggle("fuel-low", fuelRemaining <= fuelCapacity * 0.2);
  }

  function consumeFuel(amount) {
    if (!world.started || world.stranded) return false;
    if (fuelRemaining < amount) {
      fuelRemaining = 0;
      updateFuelDisplay();
      strandVehicle();
      return false;
    }
    fuelRemaining = Math.max(0, fuelRemaining - amount);
    updateFuelDisplay();
    return true;
  }

  function refundFuel(amount) {
    const refunded = Math.min(amount, fuelCapacity - fuelRemaining);
    fuelRemaining += refunded;
    updateFuelDisplay();
    return refunded;
  }

  function updateStudyStatus() {
    studyLabel.textContent = !world.started
      ? "READY"
      : `${String(routeIndex + (world.routeChoicePending || activeRoute ? 1 : 0)).padStart(2, "0")}/${currentJunctionCount()}`;
  }

  function updateWorkflow() {
    let completedSteps = 0;
    let activeStep = -1;
    let state = "ready";

    if (world.complete) {
      completedSteps = workflowSteps.length;
      state = "complete";
    } else if (world.stranded) {
      state = "stranded";
    } else if (world.started) {
      state = "active";
      if (awaitingSort) {
        completedSteps = 2;
        activeStep = 2;
      } else if (world.stationPaused && currentPart()) {
        completedSteps = 1;
        activeStep = 1;
      } else if (activeRoute &&
          (activeRoute.deadEndReached || activeRoute.stationComplete)) {
        completedSteps = 3;
        activeStep = 3;
      } else {
        activeStep = 0;
      }
    }

    workflowStrip.dataset.state = state;
    workflowCaption.textContent = state === "stranded" ? "STRANDED"
      : state === "complete" ? "CYCLE COMPLETE" : "FIELD CYCLE";
    workflowSteps.forEach((step, index) => {
      step.classList.toggle("is-done", index < completedSteps);
      step.classList.toggle("is-active", index === activeStep);
      if (index === activeStep) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
  }

  function updatePartDisplay(message) {
    const part = currentPart();
    if (part) {
      partCounter.textContent = `${world.level === precisionLevel ? "PRECISION PART" : "STATION"} ${String(partIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`;
      partName.textContent = part.name;
      partDimension.textContent = `${part.width.toFixed(1)} ± ${part.tolerance.toFixed(1)} MM`;
      caliper.measured = isWithinTolerance(part);
      inspectFeedback.textContent = message || (isExactMatch(part)
        ? "EXACT MATCH · READY TO INSPECT"
        : caliper.measured ? "WITHIN TOLERANCE · READY TO INSPECT" : "ADJUST JAWS TO TARGET");
    } else if (world.routeChoicePending) {
      partCounter.textContent = `JUNCTION ${String(routeIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`;
      partName.textContent = "CHOOSE A BRANCH";
      partDimension.textContent = world.level === precisionLevel
        ? "SMALL · MEDIUM · LARGE · ±0.1 MM" : "2 STATIONS · 1 SPORE COVE";
      inspectFeedback.textContent = message || "SELECT A ROUTE TO CONTINUE";
    } else if (activeRoute && activeRoute.side === "deadend") {
      partCounter.textContent = `JUNCTION ${String(routeIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`;
      partName.textContent = activeRoute.deadEndReached ? "REVERSE TO RETURN" : "DORMANT SPORE COVE";
      partDimension.textContent = activeRoute.deadEndReached ? "BACKTRACK TO THE FORK" : "+3 SPORES · +75 POINTS";
      inspectFeedback.textContent = message || (activeRoute.deadEndReached ? "REVERSE TO THE JUNCTION" : "FOLLOW THE PURPLE HYPHAE");
    } else if (activeRoute) {
      partCounter.textContent = `JUNCTION ${String(routeIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`;
      partName.textContent = `${activeRoute.side.toUpperCase()} ROUTE`;
      partDimension.textContent = activeRoute.station.name;
      inspectFeedback.textContent = message || (world.stationPaused ? "STATION READY" : activeRoute.stationComplete ? "REJOINING MAIN HYPHAE" : "DRIVE TO MEASUREMENT STATION");
    } else if (routeIndex < currentJunctionCount()) {
      partCounter.textContent = `JUNCTION ${String(routeIndex + 1).padStart(2, "0")} / ${String(currentJunctionCount()).padStart(2, "0")}`;
      partName.textContent = "BRANCH STATIONS AHEAD";
      partDimension.textContent = "DRIVE TO THE NEXT FORK";
      inspectFeedback.textContent = message || "FOLLOW THE GLOWING TRAIL";
    } else {
      partCounter.textContent = "ALL STATIONS COMPLETE";
      partName.textContent = `${acceptedParts} / ${currentJunctionCount()} PASSED`;
      partDimension.textContent = "ROUTE NETWORK CLEARED";
      inspectFeedback.textContent = message || "FOLLOW THE MAIN HYPHAE";
    }
    inspectButton.disabled = !world.started || world.stranded || !part || awaitingSort;
    decreaseJawButton.disabled = world.stranded || awaitingSort || !part;
    increaseJawButton.disabled = world.stranded || awaitingSort || !part;
    caliperRange.disabled = world.stranded || awaitingSort || !part;
    sortButtons.forEach((button) => {
      button.disabled = !world.started || world.stranded || !part || !awaitingSort;
    });
    sortPrompt.textContent = message || (awaitingSort
      ? "CHOOSE A SIZE LANE FOR THIS PART"
      : part ? "MEASURE, INSPECT, THEN SORT BY WIDTH"
        : world.routeChoicePending ? "CHOOSE A STATION OR SPORE DEAD END"
          : activeRoute ? `FOLLOW THE ${activeRoute.side.toUpperCase()} ROUTE`
            : routeIndex < currentJunctionCount() ? "DRIVE TO THE NEXT JUNCTION"
              : `ROUTE COMPLETE · ${sortedCorrect}/${currentJunctionCount()} SORTED RIGHT`);
    updateStudyStatus();
    updateWorkflow();
  }

  function setCaliperOpening(mm, chargeFuel) {
    if (awaitingSort || world.stranded) return;
    const wasMeasured = caliper.measured;
    const nextOpening = Number(Math.max(10, Math.min(70, mm)).toFixed(1));
    const adjustmentCost = Math.round(Math.abs(nextOpening - caliper.opening) * 10);
    if (chargeFuel && adjustmentCost > 0 && !consumeFuel(adjustmentCost)) {
      caliperRange.value = caliper.opening.toFixed(1);
      caliperReading.innerHTML = `${caliper.opening.toFixed(1)} <small>MM</small>`;
      return;
    }
    caliper.opening = nextOpening;
    const part = currentPart();
    caliper.measured = part !== null && isWithinTolerance(part);
    caliperRange.value = caliper.opening.toFixed(1);
    caliperReading.innerHTML = `${caliper.opening.toFixed(1)} <small>MM</small>`;
    if (caliper.measured && !wasMeasured) playTone(740, 0.14);
    updatePartDisplay();
    if (chargeFuel && fuelRemaining === 0) strandVehicle();
  }

  function inspectPart() {
    const part = currentPart();
    if (!world.started || !part || awaitingSort) return;
    const passed = isWithinTolerance(part);
    if (!passed) {
      if (!consumeFuel(10)) return;
      rejectedParts++;
      updateScore(-25);
      if (world.level === precisionLevel) {
        updatePartDisplay("OUT OF SPEC · -10 M · ADJUST AND RETRY");
        playTone(190, 0.18);
        if (fuelRemaining === 0) strandVehicle();
        return;
      }
      partIndex++;
      awaitingSort = false;
      resumeFromStation();
      updatePartDisplay();
      sortPrompt.textContent = currentPart() ? "OUT OF TOLERANCE · REJECTED -25" : "OUT OF TOLERANCE · REJECTED -25";
      playTone(190, 0.18);
      if (fuelRemaining === 0) strandVehicle();
      return;
    }

    acceptedParts++;
    const exact = isExactMatch(part);
    if (exact) exactMatches++;
    updateScore(exact ? 100 : 50);
    awaitingSort = true;
    const fuelRefund = exact ? refundFuel(10) : 0;
    updatePartDisplay(exact
      ? `EXACT MATCH · +100 · +${fuelRefund} M ${world.level === precisionLevel ? "MOVES" : "FUEL"} · SORT THIS PART`
      : "WITHIN TOLERANCE · +50 · SORT THIS PART");
    playTone(exact ? 880 : 740, 0.12);
  }

  function sortPart(bin) {
    const part = currentPart();
    if (!world.started || !part || !awaitingSort) return;
    const correct = bin === binForWidth(part.width);
    if (!correct && world.level === precisionLevel) {
      sortedIncorrect++;
      if (!consumeFuel(10)) return;
      updateScore(-25);
      updatePartDisplay("WRONG LANE · -10 M · CHOOSE THE CORRECT LANE");
      playTone(190, 0.18);
      if (fuelRemaining === 0) strandVehicle();
      return;
    }
    if (correct) sortedCorrect++;
    else sortedIncorrect++;
    updateScore(correct ? 50 : -25);
    awaitingSort = false;
    partIndex++;
    resumeFromStation();
    updatePartDisplay();
    sortPrompt.textContent = routeIndex < currentJunctionCount()
      ? `${correct ? "CORRECT LANE · +50" : "WRONG LANE · -25"}`
      : `ALL SORTED · ${sortedCorrect}/${currentJunctionCount()} RIGHT`;
    playTone(correct ? 660 : 190, correct ? 0.1 : 0.18);
  }

  function updateCaliperFromPointer(event) {
    if (world.stranded || awaitingSort || !currentPart()) return false;
    const rect = canvas.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;
    const compact = width < 480;
    const panelWidth = compact ? 166 : 198;
    const panelX = width - panelWidth - 12;
    const panelY = compact ? 12 : height * 0.29;
    const scaleStart = panelX + 12;
    const scaleEnd = panelX + panelWidth - 12;
    if (pointerX < panelX || pointerX > panelX + panelWidth ||
        pointerY < panelY + 45 || pointerY > panelY + 79) return false;
    const scaleWidth = scaleEnd - scaleStart;
    const minimumX = scaleStart + scaleWidth * 10 / 70;
    const ratio = Math.max(0, Math.min(1, (pointerX - minimumX) / (scaleEnd - minimumX)));
    setCaliperOpening(10 + ratio * 60, true);
    return true;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawBackground();
    drawGround();
    drawTravelPaths();
    drawRootHazards();
    drawSpores();
    drawCaliper();
    drawVehicle();
  }

  function update(dt) {
    if (!world.started || world.complete || world.stranded || world.routeChoicePending || world.stationPaused) return;
    const goRight = keys.has("ArrowRight") || keys.has("d") || keys.has("D") || touch.right;
    const goLeft = keys.has("ArrowLeft") || keys.has("a") || keys.has("A") || touch.left;
    const brake = keys.has("ArrowDown") || keys.has("s") || keys.has("S");
    const jumpDown = keys.has(" ") || keys.has("ArrowUp") || keys.has("w") || keys.has("W") || touch.jump;
    const jumpPressed = jumpDown && !jumpWasDown;
    jumpWasDown = jumpDown;

    if (goRight) world.speed += 95 * dt;
    else if (goLeft) world.speed -= 135 * dt;
    else world.speed *= Math.pow(0.88, dt * 60);
    if (brake) world.speed *= Math.pow(0.76, dt * 60);
    world.speed = Math.max(-55, Math.min(190, world.speed));

    const groundY = travelSurface(vehicle.x) - 3;
    const jumpReady = vehicle.onGround || vehicle.y >= groundY - 6;
    if (jumpReady && jumpPressed && world.speed > 4) {
      vehicle.vy = -230;
      vehicle.onGround = false;
      playTone(390, 0.07);
    }
    if (!vehicle.onGround) {
      vehicle.vy += 480 * dt;
      vehicle.y += vehicle.vy * dt;
      if (vehicle.y >= groundY) {
        vehicle.y = groundY;
        vehicle.vy = 0;
        vehicle.onGround = true;
      }
    } else {
      vehicle.y = groundY;
    }

    const previousX = vehicle.x;
    let nextX = Math.max(100, vehicle.x + world.speed * dt);
    const nextJunction = routeIndex < currentJunctionCount() ? routeJunctions[routeIndex] : null;
    if (!activeRoute && nextJunction && nextX >= nextJunction.x) {
      const distanceToJunction = Math.max(0, (nextJunction.x - vehicle.x) / 10);
      if (fuelRemaining <= distanceToJunction) {
        vehicle.x = Math.min(nextJunction.x, vehicle.x + fuelRemaining * 10);
        vehicle.y = terrain(vehicle.x) - 3;
        vehicle.vy = 0;
        vehicle.onGround = true;
        world.camera = Math.max(0, vehicle.x - width * 0.31);
        world.distance = Math.max(0, Math.floor((vehicle.x - 100) / 10));
        world.speed = 0;
        fuelRemaining = 0;
        updateFuelDisplay();
        distanceLabel.innerHTML = `${String(world.distance).padStart(3, "0")} <small>M</small>`;
        strandVehicle();
        return;
      }
      fuelRemaining -= distanceToJunction;
      updateFuelDisplay();
      showRouteChoice();
      distanceLabel.innerHTML = `${String(Math.floor((vehicle.x - 100) / 10)).padStart(3, "0")} <small>M</small>`;
      speedLabel.textContent = "00";
      return;
    }
    if (activeRoute && activeRoute.side === "deadend") {
      const junction = routeJunctions[activeRoute.junctionIndex];
      if (!activeRoute.deadEndReached && nextX < junction.x) nextX = junction.x;
      if (nextX >= junction.deadEndX) {
        nextX = junction.deadEndX;
        if (!activeRoute.deadEndReached) {
          activeRoute.deadEndReached = true;
          world.speed = 0;
          updatePartDisplay("DORMANT SPORE FOUND · REVERSE TO RETURN");
        }
      } else if (activeRoute.deadEndReached && nextX <= junction.x) {
        nextX = junction.x;
      }
    } else if (activeRoute && nextX >= routeJunctions[activeRoute.junctionIndex].mergeX) {
      nextX = routeJunctions[activeRoute.junctionIndex].mergeX;
    }
    const slopeAngle = (travelSurface(nextX + 13) - travelSurface(nextX - 13)) / 26;
    const steering = goLeft === goRight ? 0 : goLeft ? -1 : 1;
    const targetAngle = slopeAngle + (!vehicle.onGround ? steering * 0.45 : 0);
    vehicle.angle += (targetAngle - vehicle.angle) * Math.min(1, dt * 6);
    vehicle.x = nextX;
    fuelRemaining = Math.max(0, fuelRemaining - Math.abs(vehicle.x - previousX) / 10);
    if (fuelRemaining < 0.000001) fuelRemaining = 0;
    updateFuelDisplay();
    vehicle.wheelSpin += world.speed * dt * 0.08;
    world.camera = Math.max(0, vehicle.x - width * 0.31);
    world.distance = Math.max(0, Math.floor((vehicle.x - 100) / 10));

    if (activeRoute && activeRoute.side === "deadend" && activeRoute.deadEndReached) {
      const junction = routeJunctions[activeRoute.junctionIndex];
      if (vehicle.x >= junction.deadEndX) {
        vehicle.x = junction.deadEndX;
        vehicle.y = travelSurface(vehicle.x) - 3;
        vehicle.vy = 0;
        vehicle.onGround = true;
        wakeDormantSpore(junction);
      } else if (vehicle.x <= junction.x) {
        vehicle.x = junction.x;
        vehicle.y = terrain(vehicle.x) - 3;
        vehicle.vy = 0;
        vehicle.onGround = true;
        world.speed = 0;
        activeRoute = null;
        routeIndex++;
        updatePartDisplay("SPORE COVE CLEARED · CHOOSE THE NEXT FORK");
      }
    } else if (activeRoute && activeRoute.side !== "deadend" && !world.stationPaused) {
      const junction = routeJunctions[activeRoute.junctionIndex];
      if (!activeRoute.stationComplete && vehicle.x >= junction.stationX) {
        vehicle.x = junction.stationX;
        vehicle.y = travelSurface(vehicle.x) - 3;
        vehicle.vy = 0;
        vehicle.onGround = true;
        world.speed = 0;
        world.stationPaused = true;
        parts.push(activeRoute.station);
        updatePartDisplay();
      } else if (activeRoute.stationComplete && vehicle.x >= junction.mergeX) {
        activeRoute = null;
        routeIndex++;
        updatePartDisplay();
      }
    }
    world.camera = Math.max(0, vehicle.x - width * 0.31);
    world.distance = Math.max(0, Math.floor((vehicle.x - 100) / 10));
    checkRootCollisions();

    for (let i = 0; i < 1000; i++) {
      if (collected.has(i)) continue;
      const spore = sporePosition(i);
      if (Math.abs(spore.x - vehicle.x) < 25 && Math.abs(spore.y - (vehicle.y - 18)) < 46) {
        collected.add(i);
        world.spores++;
        playTone(660, 0.1);
      }
      if (spore.x > vehicle.x + 1200) break;
    }

    if (world.distance >= 500) {
      completeLevel();
    }
    distanceLabel.innerHTML = `${String(world.distance).padStart(3, "0")} <small>M</small>`;
    sporesLabel.innerHTML = `${String(world.spores).padStart(2, "0")} <small>✳</small>`;
    speedLabel.textContent = String(Math.round(Math.abs(world.speed) * 0.16)).padStart(2, "0");
    if (fuelRemaining === 0 && !world.complete) strandVehicle();
  }

  function frame(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000 || 0);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function initializeLevel(level, campaignScore, spores) {
    if (!Number.isSafeInteger(level) || level < 1 || level > levelThemes.length ||
        !Number.isSafeInteger(campaignScore) || !Number.isSafeInteger(spores) || spores < 0) {
      throw new Error("Cannot initialize a level with invalid campaign progress.");
    }
    world.level = level;
    world.distance = 0;
    world.spores = spores;
    world.speed = 0;
    world.camera = 0;
    world.complete = false;
    world.started = true;
    world.stranded = false;
    world.routeChoicePending = false;
    world.stationPaused = false;
    score = campaignScore;
    levelStartScore = campaignScore;
    levelStartSpores = spores;
    fuelCapacity = fuelBudgetByLevel[level - 1];
    fuelRemaining = fuelCapacity;
    parts = [];
    partIndex = 0;
    routeIndex = 0;
    activeRoute = null;
    acceptedParts = 0;
    rejectedParts = 0;
    exactMatches = 0;
    sortedCorrect = 0;
    sortedIncorrect = 0;
    awaitingSort = false;
    vehicle.x = 115;
    vehicle.y = 0;
    vehicle.vy = 0;
    vehicle.angle = 0;
    vehicle.wheelSpin = 0;
    vehicle.onGround = true;
    jumpWasDown = false;
    collected.clear();
    resetHazardState();
    buildDecor();
    routeButtons.forEach((button) => { button.disabled = false; });
    completeCard.hidden = true;
    victorySummary.hidden = true;
    strandedCard.hidden = true;
    routeChoice.hidden = true;
    progressionNote.hidden = true;
    distanceLabel.innerHTML = "000 <small>M</small>";
    sporesLabel.innerHTML = `${String(spores).padStart(2, "0")} <small>✳</small>`;
    speedLabel.textContent = "00";
    scoreLabel.textContent = campaignScore < 0
      ? `-${String(Math.abs(campaignScore)).padStart(3, "0")}`
      : String(campaignScore).padStart(4, "0");
    updateLevelLabel();
    updateFuelDisplay();
    setCaliperOpening(level === precisionLevel ? 34.9 : 24);
    updatePartDisplay();
    saveCampaignCheckpoint(level, campaignScore, spores);
  }

  function begin(resumeSaved) {
    const checkpoint = resumeSaved ? savedProgress.checkpoint : null;
    operatorNameInput.value = currentOperatorName();
    if (checkpoint) initializeLevel(checkpoint.level, checkpoint.score, checkpoint.spores);
    else initializeLevel(1, 0, 0);
    startCard.hidden = true;
    playTone(520, 0.08);
  }

  function strandVehicle() {
    if (world.stranded || world.complete) return;
    world.stranded = true;
    world.speed = 0;
    world.stationPaused = false;
    world.routeChoicePending = false;
    routeChoice.hidden = true;
    completeCard.hidden = true;
    strandedCard.hidden = false;
    speedLabel.textContent = "00";
    keys.clear();
    touch.left = false;
    touch.right = false;
    touch.jump = false;
    jumpWasDown = false;
    updatePartDisplay("OUT OF FUEL · RETRY THIS LEVEL");
    playTone(130, 0.24);
  }

  function completeLevel() {
    world.complete = true;
    updateStudyStatus();
    updateWorkflow();
    completeCard.hidden = false;
    victorySummary.hidden = true;
    completeCard.classList.remove("is-victory");
    if (world.level < levelThemes.length) {
      savedProgress.completedLevels = Math.max(savedProgress.completedLevels, world.level);
      saveCampaignCheckpoint(world.level + 1, score, world.spores);
      completeKicker.textContent = `LEVEL ${world.level} COMPLETE`;
      completeHeading.textContent = `Level ${world.level}`;
      completeWord.textContent = "cleared.";
      resultCopy.textContent = `Campaign score: ${score}. ${acceptedParts} of ${parts.length} parts passed. The next grove is ready.`;
      endButtonLabel.textContent = `START LEVEL ${world.level + 1}`;
      progressionNote.hidden = false;
      let seconds = 3;
      progressionNote.textContent = `LEVEL ${world.level + 1} STARTS IN ${seconds}...`;
      progressionTimer = window.setInterval(() => {
        seconds--;
        if (seconds <= 0) startNextLevel();
        else progressionNote.textContent = `LEVEL ${world.level + 1} STARTS IN ${seconds}...`;
      }, 1000);
    } else {
      const operatorName = currentOperatorName();
      savedProgress.operatorName = operatorName;
      savedProgress.completedLevels = levelThemes.length;
      savedProgress.highScore = Math.max(savedProgress.highScore, score);
      savedProgress.checkpoint = null;
      savedProgress.lastRun = {
        score,
        completedLevels: levelThemes.length,
        acceptedParts,
        exactMatches,
        sortedCorrect,
        rejectedAttempts: rejectedParts,
        sortingErrors: sortedIncorrect,
        spores: world.spores
      };
      persistProgress();
      completeKicker.textContent = "FIVE-PART PRECISION TRIAL CLEARED";
      completeHeading.textContent = "Victory!";
      completeWord.textContent = "complete.";
      resultCopy.textContent = `${acceptedParts} parts completed · ${exactMatches} exact · ${sortedCorrect}/${currentJunctionCount()} sorted right · ${rejectedParts} measurement retries · ${sortedIncorrect} sort errors · ${world.spores} spores.`;
      victoryOperator.textContent = operatorName;
      victoryScore.textContent = score.toLocaleString("en-US");
      victoryBestScore.textContent = savedProgress.highScore.toLocaleString("en-US");
      victoryLevels.textContent = `${world.level} / ${levelThemes.length}`;
      victorySummary.hidden = false;
      completeCard.classList.add("is-victory");
      endButtonLabel.textContent = "REPLAY CAMPAIGN";
      progressionNote.hidden = true;
    }
    playTone(520, 0.16);
  }

  function startNextLevel() {
    if (world.level >= levelThemes.length) return;
    if (progressionTimer !== null) {
      window.clearInterval(progressionTimer);
      progressionTimer = null;
    }
    initializeLevel(world.level + 1, score, world.spores);
  }

  function continueCampaign() {
    if (world.level < levelThemes.length) startNextLevel();
    else restart();
  }

  function restart() {
    if (progressionTimer !== null) {
      window.clearInterval(progressionTimer);
      progressionTimer = null;
    }
    initializeLevel(1, 0, 0);
  }

  function retryLevel() {
    if (progressionTimer !== null) {
      window.clearInterval(progressionTimer);
      progressionTimer = null;
    }
    initializeLevel(world.level, levelStartScore, levelStartSpores);
  }

  function playTone(frequency, duration) {
    if (!soundOn) return;
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const startedAt = audioContext.currentTime;
    const endsAt = startedAt + duration;
    const impact = frequency < 250;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = impact ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, startedAt);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(35, frequency * (impact ? 0.68 : 1.045)),
      endsAt
    );
    gain.gain.setValueAtTime(0.0001, startedAt);
    gain.gain.linearRampToValueAtTime(impact ? 0.035 : 0.045, startedAt + Math.min(0.018, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, endsAt);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(startedAt);
    oscillator.stop(endsAt);

    const overtone = audioContext.createOscillator();
    const overtoneGain = audioContext.createGain();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(frequency * (impact ? 1.48 : 2.01), startedAt);
    overtoneGain.gain.setValueAtTime(0.0001, startedAt);
    overtoneGain.gain.linearRampToValueAtTime(impact ? 0.008 : 0.012, startedAt + Math.min(0.014, duration * 0.2));
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startedAt + duration * 0.88);
    overtone.connect(overtoneGain);
    overtoneGain.connect(audioContext.destination);
    overtone.start(startedAt);
    overtone.stop(endsAt);
  }

  document.getElementById("start-button").addEventListener("click", begin);
  document.getElementById("restart-button").addEventListener("click", continueCampaign);
  document.getElementById("retry-level-button").addEventListener("click", retryLevel);
  document.getElementById("sound-button").addEventListener("click", (event) => {
    soundOn = !soundOn;
    event.currentTarget.style.color = soundOn ? "#a6c877" : "";
    event.currentTarget.setAttribute("aria-label", soundOn ? "Mute sound" : "Turn sound on");
    if (soundOn) playTone(520, 0.07);
  });
  document.getElementById("jaw-decrease").addEventListener("click", () => setCaliperOpening(caliper.opening - 0.1, true));
  document.getElementById("jaw-increase").addEventListener("click", () => setCaliperOpening(caliper.opening + 0.1, true));
  inspectButton.addEventListener("click", inspectPart);
  routeButtons.forEach((button) => {
    button.addEventListener("click", () => chooseRoute(button.dataset.route));
  });
  sortButtons.forEach((button) => {
    button.addEventListener("click", () => sortPart(button.dataset.bin));
  });
  caliperRange.addEventListener("input", () => setCaliperOpening(Number(caliperRange.value), true));

  window.addEventListener("keydown", (event) => {
    if (event.target === caliperRange) return;
    if (world.routeChoicePending && !event.repeat &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      chooseRoute(["ArrowUp", "ArrowLeft"].includes(event.key) ? "upper" : "lower");
      return;
    }
    if (world.routeChoicePending && !event.repeat && (event.key === "e" || event.key === "E")) {
      event.preventDefault();
      chooseRoute("deadend");
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " "].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    if (event.key === "Enter" && !world.started) begin();
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key));
  window.addEventListener("keydown", (event) => {
    if (event.repeat || !world.started || awaitingSort || !currentPart()) return;
    if (event.key === "[") setCaliperOpening(caliper.opening - 0.1, true);
    if (event.key === "]") setCaliperOpening(caliper.opening + 0.1, true);
  });
  window.addEventListener("blur", () => {
    keys.clear();
    Object.keys(touch).forEach((key) => { touch[key] = false; });
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (!world.started || !updateCaliperFromPointer(event)) return;
    caliper.dragging = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (caliper.dragging) updateCaliperFromPointer(event);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => {
    canvas.addEventListener(name, () => { caliper.dragging = false; });
  });
  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      touch[control] = true;
      button.setPointerCapture(event.pointerId);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => {
      button.addEventListener(name, () => { touch[control] = false; });
    });
  });

  window.addEventListener("resize", resize);
  updatePartDisplay();
  updateLevelLabel();
  resize();
  vehicle.y = terrain(vehicle.x) - 3;
  requestAnimationFrame(frame);
})();
