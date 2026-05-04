const levels = [
  {
    id: 1,
    cipher: "Caesar Cipher",
    title: "Level 1: Transit Camera Cache",
    objective: "Undo the shift and recover the full plaintext message left at the subway drop.",
    variants: {
      easy: "DROP IS PARACODE",
      medium: "THE DROP IS PARACODE STATION",
      hard: "MEET BELOW PARACODE STATION"
    },
    keyInfo: "Shift key: 3",
    fragment: "SHADOW",
    evidenceLabel: "Transit cache coordinates",
    hints: [
      "Caesar shifts every letter by the same amount. This message was pushed forward, not backward.",
      "A backward shift of 3 reveals the full plaintext sentence. Keep the whole sentence intact when you submit it."
    ],
    storyStep: "Signal 1 / Entry Point",
    storyCopy:
      "Null Raven's first message was hidden in a transit camera buffer. It points the team to Paracode Station, the same subway node used to stage the archive intrusion and hide the mirror index."
  },
  {
    id: 2,
    cipher: "Vigenere Cipher",
    title: "Level 2: Mirror Archive",
    objective: "Use the analyst key to recover the full plaintext message from the archive mirror.",
    variants: {
      easy: "THE KEY IS NIGHTFALL",
      medium: "THE KEYWORD IS NIGHTFALL",
      hard: "THE ARCHIVE NAME IS NIGHTFALL"
    },
    keyInfo: "Vigenere key: LEMON",
    fragment: "KEY",
    evidenceLabel: "Mirror archive codename",
    hints: [
      "Vigenere repeats a key across the plaintext. The analyst key for this level is LEMON.",
      "Decrypting the line reveals a full sentence ending with the stolen bundle codename. Submit the entire sentence."
    ],
    storyStep: "Signal 2 / Payload",
    storyCopy:
      "Inside the Paracode Station cache, the team uncovers a mirrored archive index. That index names the NIGHTFALL bundle and directs the next operator toward a safehouse notebook tied to the same breach."
  },
  {
    id: 3,
    cipher: "Playfair Cipher",
    title: "Level 3: Safehouse Notebook",
    objective: "Decode the digraph message and recover the full safehouse plaintext.",
    variants: {
      easy: "WORD MONARCH",
      medium: "ACCESS WORD MONARCH",
      hard: "SAFEHOUSE WORD MONARCH"
    },
    keyInfo: "Playfair square key: SECURITY",
    fragment: "VECTOR",
    evidenceLabel: "Safehouse access phrase",
    hints: [
      "Playfair works in letter pairs and merges I/J. Build the square from SECURITY.",
      "The decrypted text gives an access word used at Null Raven's safehouse. It is a single royal title."
    ],
    storyStep: "Signal 3 / Safehouse",
    storyCopy:
      "The NIGHTFALL archive names a safehouse locker. Inside, the team finds a notebook that reveals the access phrase needed to reach Null Raven's emergency dead drop."
  },
  {
    id: 4,
    cipher: "Vernam Cipher",
    title: "Level 4: Emergency Dead Drop",
    objective: "XOR the bitstream and recover the final plaintext before the dead drop self-erases.",
    variants: {
      easy: "ALERT",
      medium: "ALARM",
      hard: "PANIC"
    },
    keyInfo: "Vernam key: XMCKL",
    fragment: "LOCK",
    evidenceLabel: "Dead drop warning",
    hints: [
      "Vernam is bitwise XOR. Pair each ciphertext byte with the matching byte from XMCKL.",
      "The plaintext is a five-letter warning word. XOR the first bytes to reveal the leading letter."
    ],
    storyStep: "Signal 4 / Dead Drop",
    storyCopy:
      "Using the safehouse phrase, the team reaches Null Raven's final dead drop. The packet carries a one-time-pad warning that confirms the evidence must be combined immediately to open the vault."
  }
];

const finalSolution = levels.map((level) => level.fragment).join("-");
const leaderboard = [];

const scoringByDifficulty = {
  easy: {
    label: "Easy",
    correctBase: 280,
    wrongAttemptPenalty: 10,
    hintPenalty: 20,
    levelTimePenaltyStep: 20,
    levelTimePenaltyAmount: 4,
    perfectLevelBonus: 20,
    finalUnlockBonus: 120
  },
  medium: {
    label: "Medium",
    correctBase: 250,
    wrongAttemptPenalty: 20,
    hintPenalty: 35,
    levelTimePenaltyStep: 15,
    levelTimePenaltyAmount: 5,
    perfectLevelBonus: 40,
    finalUnlockBonus: 150
  },
  hard: {
    label: "Hard",
    correctBase: 235,
    wrongAttemptPenalty: 30,
    hintPenalty: 50,
    levelTimePenaltyStep: 10,
    levelTimePenaltyAmount: 8,
    perfectLevelBonus: 70,
    finalUnlockBonus: 200
  }
};

const state = {
  username: "",
  playMode: "solo",
  teamName: "",
  players: [],
  difficulty: "medium",
  sessionActive: false,
  currentLevel: 0,
  solved: [],
  score: 0,
  wrongAttempts: 0,
  totalHintsUsed: 0,
  levelWrongAttempts: {},
  hintsUsed: {},
  levelStartTime: 0,
  totalStartTime: 0,
  lastTickNow: Date.now(),
  totalElapsedBeforeRun: 0,
  totalElapsedMs: 0,
  levelElapsedMs: 0,
  gameCompleted: false
};

const revealItems = document.querySelectorAll(".reveal");
const sessionGate = document.getElementById("session-gate");
const sessionForm = document.getElementById("session-form");
const usernameInput = document.getElementById("username-input");
const teammateInput = document.getElementById("teammate-input");
const teamNameInput = document.getElementById("team-name-input");
const teamFields = document.getElementById("team-fields");
const sessionFeedback = document.getElementById("session-feedback");
const activeUsername = document.getElementById("active-username");
const activeMode = document.getElementById("active-mode");
const activeDifficulty = document.getElementById("active-difficulty");
const scoreValue = document.getElementById("score-value");
const attemptsValue = document.getElementById("attempts-value");
const hintsUsedValue = document.getElementById("hints-used-value");
const levelsClearedValue = document.getElementById("levels-cleared-value");
const levelTimer = document.getElementById("level-timer");
const totalTimer = document.getElementById("total-timer");
const storyStep = document.getElementById("story-step");
const storyCopy = document.getElementById("story-copy");
const levelTrack = document.getElementById("level-track");
const progressFill = document.getElementById("progress-fill");
const progressCopy = document.getElementById("progress-copy");
const fragmentsContainer = document.getElementById("fragments");
const levelTitle = document.getElementById("level-title");
const levelBadge = document.getElementById("level-badge");
const cipherName = document.getElementById("cipher-name");
const levelObjective = document.getElementById("level-objective");
const consoleAssignee = document.getElementById("console-assignee");
const encryptedClue = document.getElementById("encrypted-clue");
const hintCopy = document.getElementById("hint-copy");
const hintText = document.getElementById("hint-text");
const showHintButton = document.getElementById("show-hint");
const answerForm = document.getElementById("answer-form");
const answerInput = document.getElementById("answer-input");
const submitAnswer = document.getElementById("submit-answer");
const feedback = document.getElementById("feedback");
const finalPanel = document.getElementById("final-panel");
const finalForm = document.getElementById("final-form");
const finalInput = document.getElementById("final-input");
const finalSubmit = document.getElementById("final-submit");
const finalFeedback = document.getElementById("final-feedback");
const retryButton = document.getElementById("retry-game");
const leaderboardBody = document.getElementById("leaderboard-body");
const assignedOperator = document.getElementById("assigned-operator");
const teamEvidence = document.getElementById("team-evidence");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealItems.forEach((item) => revealObserver.observe(item));

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    const selector = button.getAttribute("data-scroll");
    const target = selector ? document.querySelector(selector) : null;

    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

function normalizeAnswer(value) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function elapsedSeconds(ms) {
  return Math.floor(ms / 1000);
}

function getCurrentLevel() {
  return levels[state.currentLevel];
}

function isTeamMode() {
  return state.playMode === "team";
}

function getRunLabel() {
  if (isTeamMode()) {
    return state.teamName || state.players.join(" + ");
  }

  return state.username;
}

function getAssignedPlayerName(levelIndex = state.currentLevel) {
  if (!state.players.length) {
    return "Awaiting session";
  }

  return state.players[levelIndex % state.players.length];
}

function normalizeLettersOnly(value) {
  return value.toUpperCase().replace(/[^A-Z]/g, "");
}

function groupText(value, size) {
  const chars = value.match(new RegExp(`.{1,${size}}`, "g"));
  return chars ? chars.join(" ") : value;
}

function caesarEncrypt(plainText, shift) {
  let output = "";

  for (const char of plainText) {
    if (/[A-Z]/.test(char)) {
      const code = char.charCodeAt(0) - 65;
      output += String.fromCharCode(((code + shift) % 26) + 65);
    } else {
      output += char;
    }
  }

  return output;
}

function vigenereEncrypt(plainText, key) {
  const cleanPlain = normalizeLettersOnly(plainText);
  const cleanKey = normalizeLettersOnly(key);
  let output = "";

  for (let index = 0; index < cleanPlain.length; index += 1) {
    const plainCode = cleanPlain.charCodeAt(index) - 65;
    const keyCode = cleanKey.charCodeAt(index % cleanKey.length) - 65;
    output += String.fromCharCode(((plainCode + keyCode) % 26) + 65);
  }

  return groupText(output, 5);
}

function buildPlayfairSquare(keyword) {
  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
  const seed = `${normalizeLettersOnly(keyword).replace(/J/g, "I")}${alphabet}`;
  let square = "";

  for (const char of seed) {
    if (!square.includes(char)) {
      square += char;
    }
  }

  return square;
}

function preparePlayfairPairs(plainText) {
  const clean = normalizeLettersOnly(plainText).replace(/J/g, "I");
  const pairs = [];

  for (let index = 0; index < clean.length; ) {
    const first = clean[index];
    let second = clean[index + 1];

    if (!second) {
      second = "X";
      index += 1;
    } else if (first === second) {
      second = "X";
      index += 1;
    } else {
      index += 2;
    }

    pairs.push([first, second]);
  }

  return pairs;
}

function getPlayfairPosition(square, char) {
  const index = square.indexOf(char);
  return [Math.floor(index / 5), index % 5];
}

function playfairEncrypt(plainText, keyword) {
  const square = buildPlayfairSquare(keyword);
  const pairs = preparePlayfairPairs(plainText);

  return pairs
    .map(([first, second]) => {
      const [rowOne, colOne] = getPlayfairPosition(square, first);
      const [rowTwo, colTwo] = getPlayfairPosition(square, second);

      if (rowOne === rowTwo) {
        return (
          square[rowOne * 5 + ((colOne + 1) % 5)] +
          square[rowTwo * 5 + ((colTwo + 1) % 5)]
        );
      }

      if (colOne === colTwo) {
        return (
          square[((rowOne + 1) % 5) * 5 + colOne] +
          square[((rowTwo + 1) % 5) * 5 + colTwo]
        );
      }

      return square[rowOne * 5 + colTwo] + square[rowTwo * 5 + colOne];
    })
    .join(" ");
}

function toBinaryByte(char) {
  return char.charCodeAt(0).toString(2).padStart(8, "0");
}

function vernamCipherBits(plainText, key) {
  const cleanPlain = normalizeLettersOnly(plainText);
  const cleanKey = normalizeLettersOnly(key);
  const cipherBits = [...cleanPlain].map((char, index) =>
    (char.charCodeAt(0) ^ cleanKey.charCodeAt(index)).toString(2).padStart(8, "0")
  );
  const keyBits = [...cleanKey].map((char) => toBinaryByte(char));

  return `Ciphertext bits: ${cipherBits.join(" ")}\nKey bits:        ${keyBits.join(" ")}`;
}

function getDifficultyVariant(level) {
  return level.variants[state.difficulty] || level.variants.medium;
}

function getActiveAnswer(level) {
  return getDifficultyVariant(level);
}

function getActiveEncryptedClue(level) {
  const plainText = getDifficultyVariant(level);

  switch (level.cipher) {
    case "Caesar Cipher":
      return caesarEncrypt(plainText, 3);
    case "Vigenere Cipher":
      return vigenereEncrypt(plainText, "LEMON");
    case "Playfair Cipher":
      return playfairEncrypt(plainText, "SECURITY");
    case "Vernam Cipher":
      return vernamCipherBits(plainText, "XMCKL");
    default:
      return plainText;
  }
}

function getLevelHintCount(levelId) {
  return state.hintsUsed[levelId] || 0;
}

function getLevelWrongAttempts(levelId) {
  return state.levelWrongAttempts[levelId] || 0;
}

function getScoringProfile() {
  return scoringByDifficulty[state.difficulty] || scoringByDifficulty.medium;
}

function setFeedback(element, message, tone) {
  element.textContent = message;
  element.className = `feedback ${tone}`;
}

function startLevelTimer() {
  state.levelStartTime = Date.now();
  state.levelElapsedMs = 0;
}

function startRun(username, difficulty, playMode, teammate, teamName) {
  state.username = username;
  state.playMode = playMode;
  state.teamName = playMode === "team" ? teamName : "";
  state.players = playMode === "team" ? [username, teammate] : [username];
  state.difficulty = difficulty;
  state.sessionActive = true;
  state.currentLevel = 0;
  state.solved = [];
  state.score = 0;
  state.wrongAttempts = 0;
  state.totalHintsUsed = 0;
  state.levelWrongAttempts = {};
  state.hintsUsed = {};
  state.totalStartTime = Date.now();
  state.lastTickNow = Date.now();
  state.totalElapsedBeforeRun = 0;
  state.totalElapsedMs = 0;
  state.gameCompleted = false;
  startLevelTimer();

  activeUsername.textContent = getRunLabel();
  activeMode.textContent = isTeamMode() ? "Team" : "Solo";
  activeDifficulty.textContent = getScoringProfile().label;
  sessionGate.classList.add("hidden");
  sessionForm.reset();
  teamFields.classList.add("hidden");
  setFeedback(sessionFeedback, "Leaderboard data only lasts until this page is refreshed.", "info");
  setFeedback(feedback, "Decrypt the active transmission and submit the full plaintext.", "info");
  setFeedback(finalFeedback, "Complete every level to unlock the final passphrase field.", "info");
  render();
}

function resetForRetry() {
  state.sessionActive = false;
  state.username = "";
  state.playMode = "solo";
  state.teamName = "";
  state.players = [];
  state.difficulty = "medium";
  state.currentLevel = 0;
  state.solved = [];
  state.score = 0;
  state.wrongAttempts = 0;
  state.totalHintsUsed = 0;
  state.levelWrongAttempts = {};
  state.hintsUsed = {};
  state.totalStartTime = 0;
  state.totalElapsedBeforeRun = 0;
  state.totalElapsedMs = 0;
  state.levelElapsedMs = 0;
  state.levelStartTime = 0;
  state.gameCompleted = false;
  activeUsername.textContent = "Awaiting session";
  activeMode.textContent = "Solo";
  activeDifficulty.textContent = "Medium";
  finalInput.value = "";
  answerInput.value = "";
  sessionGate.classList.remove("hidden");
  usernameInput.focus();
  render();
  setFeedback(sessionFeedback, "Enter a username to begin a new run. Leaderboard entries stay until refresh.", "info");
}

function renderLevelTrack() {
  levelTrack.innerHTML = "";

  levels.forEach((level, index) => {
    const card = document.createElement("article");
    const isSolved = state.solved.includes(level.id);
    const isCurrent = state.sessionActive && index === state.currentLevel && !isSolved && !state.gameCompleted;
    const isLocked = !state.sessionActive || index > state.solved.length;
    const statusText = isSolved ? "Solved" : isCurrent ? "Current target" : isLocked ? "Locked" : "Ready";

    card.className = "level-card";
    if (isSolved) {
      card.classList.add("completed");
    } else if (isCurrent) {
      card.classList.add("current");
    } else if (isLocked) {
      card.classList.add("locked");
    }

    card.innerHTML = `
      <span class="level-meta">Level ${level.id} / ${level.cipher}</span>
      <h3 class="level-name">${level.title}</h3>
      <p>${statusText}</p>
    `;

    levelTrack.appendChild(card);
  });
}

function renderFragments() {
  fragmentsContainer.innerHTML = "";

  levels.forEach((level) => {
    const chip = document.createElement("div");
    const solved = state.solved.includes(level.id);

    chip.className = "fragment-chip";
    chip.innerHTML = `
      <span>Fragment ${level.id}</span>
      <strong>${solved ? level.fragment : "LOCKED"}</strong>
    `;

    fragmentsContainer.appendChild(chip);
  });
}

function renderProgress() {
  const solvedCount = state.solved.length;
  const percent = (solvedCount / levels.length) * 100;

  progressFill.style.width = `${percent}%`;
  progressCopy.textContent = `${solvedCount} / ${levels.length} levels solved`;
  scoreValue.textContent = state.score.toString();
  attemptsValue.textContent = state.wrongAttempts.toString();
  hintsUsedValue.textContent = state.totalHintsUsed.toString();
  levelsClearedValue.textContent = `${solvedCount} / ${levels.length}`;
  levelTimer.textContent = formatTime(elapsedSeconds(state.levelElapsedMs));
  totalTimer.textContent = formatTime(elapsedSeconds(state.totalElapsedMs));
  renderFragments();
}

function renderTeamEvidence() {
  teamEvidence.innerHTML = "";

  if (!state.sessionActive) {
    assignedOperator.textContent = "Awaiting session start.";
    teamEvidence.innerHTML = '<div class="evidence-item"><span>No evidence yet</span><strong>Start a solo or team session to track the linked clues.</strong></div>';
    return;
  }

  assignedOperator.textContent = isTeamMode()
    ? `${getAssignedPlayerName()} is on the active clue while the other operator cross-checks the previous evidence.`
    : `${state.username} is carrying the full evidence chain alone.`;

  levels.forEach((level, index) => {
    const item = document.createElement("div");
    const solved = state.solved.includes(level.id);
    item.className = "evidence-item";
    item.innerHTML = `
      <span>${getAssignedPlayerName(index)} / ${level.evidenceLabel}</span>
      <strong>${solved ? getDifficultyVariant(level) : "Pending evidence"}</strong>
    `;
    teamEvidence.appendChild(item);
  });
}

function renderStory() {
  if (!state.sessionActive) {
    storyStep.textContent = "Session locked.";
    storyCopy.textContent = "Enter a username to activate the relay and start tracing the hacker's messages.";
    return;
  }

  if (state.gameCompleted) {
    storyStep.textContent = "Archive opened.";
    storyCopy.textContent =
      "You have followed Null Raven from the transit cache to the mirror archive, safehouse, and final dead drop before the evidence vanished.";
    return;
  }

  if (state.solved.length === levels.length) {
    storyStep.textContent = "Vault staging.";
    storyCopy.textContent =
      "All four linked signals have been decrypted. The combined evidence from every breach point now aligns into a single passphrase that can open the archive.";
    return;
  }

  const level = getCurrentLevel();
  storyStep.textContent = level.storyStep;
  storyCopy.textContent = `${level.storyCopy} ${level.keyInfo} Assigned to ${getAssignedPlayerName()}.`;
}

function renderActiveLevel() {
  if (!state.sessionActive) {
    levelTitle.textContent = "Awaiting Session Start";
    levelBadge.textContent = "Standby";
    cipherName.textContent = "No level loaded";
    levelObjective.textContent = "Start a session to load the first relay message.";
    consoleAssignee.textContent = "Session not started";
    encryptedClue.textContent = "Session not started.";
    hintCopy.textContent = "Hints are optional and cost points when revealed.";
    hintText.textContent = "Start the session to enable hint controls.";
    answerInput.disabled = true;
    answerInput.placeholder = "Start the session first";
    submitAnswer.disabled = true;
    showHintButton.disabled = true;
    return;
  }

  if (state.gameCompleted) {
    levelTitle.textContent = "All relay nodes decrypted";
    levelBadge.textContent = "Complete";
    cipherName.textContent = "Vault Assembly";
    levelObjective.textContent = "Combine the four recovered fragments in level order and unlock the archive.";
    consoleAssignee.textContent = getRunLabel();
    encryptedClue.textContent = "All four transmissions are solved. The final vault awaits.";
    hintCopy.textContent = "All hints exhausted.";
    hintText.textContent = "No more hints needed. Assemble the fragments in level order.";
    answerInput.value = "";
    answerInput.disabled = true;
    answerInput.placeholder = "Run complete";
    submitAnswer.disabled = true;
    showHintButton.disabled = true;
    return;
  }

  if (state.solved.length === levels.length) {
    levelTitle.textContent = "Relay complete";
    levelBadge.textContent = "Vault Ready";
    cipherName.textContent = "Final Assembly";
    levelObjective.textContent = "Use the four recovered fragments to unlock Null Raven's archive.";
    consoleAssignee.textContent = getRunLabel();
    encryptedClue.textContent = "Every field transmission has been solved. Build the final passphrase from the recovered fragments.";
    hintCopy.textContent = "Cipher hints complete.";
    hintText.textContent = "Combine the fragments in level order with hyphens.";
    answerInput.value = "";
    answerInput.disabled = true;
    answerInput.placeholder = "Proceed to the final vault";
    submitAnswer.disabled = true;
    showHintButton.disabled = true;
    return;
  }

  const level = getCurrentLevel();
  const usedHints = getLevelHintCount(level.id);
  const nextHint = level.hints[usedHints];

  levelTitle.textContent = level.title;
  levelBadge.textContent = "Current";
  cipherName.textContent = level.cipher;
  levelObjective.textContent = level.objective;
  consoleAssignee.textContent = getAssignedPlayerName();
  encryptedClue.textContent = getActiveEncryptedClue(level);
  hintCopy.textContent = `${usedHints} / ${level.hints.length} hints revealed on this level`;
  hintText.textContent = usedHints === 0 ? "No hint revealed yet." : level.hints.slice(0, usedHints).join(" ");
  answerInput.disabled = false;
  answerInput.placeholder = "Enter the full decrypted plaintext";
  submitAnswer.disabled = false;
  showHintButton.disabled = !nextHint;
}

function renderFinalState() {
  const ready = state.sessionActive && state.solved.length === levels.length;

  finalInput.disabled = !ready;
  finalSubmit.disabled = !ready;
  finalInput.placeholder = ready ? "Example: WORD-WORD-WORD-WORD" : "Awaiting all fragments...";

  if (!state.sessionActive) {
    setFeedback(finalFeedback, "Start a session to activate the vault console.", "info");
    return;
  }

  if (!ready) {
    setFeedback(finalFeedback, "Complete every level to unlock the final passphrase field.", "info");
    return;
  }

  if (!state.gameCompleted) {
    setFeedback(finalFeedback, "Vault ready. Assemble the fragments in level order.", "info");
  }
}

function renderLeaderboard() {
  leaderboardBody.innerHTML = "";

  if (leaderboard.length === 0) {
    leaderboardBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-cell">No completed runs yet.</td>
      </tr>
    `;
    return;
  }

  const ranked = [...leaderboard].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    return a.timeMs - b.timeMs;
  });

  ranked.forEach((entry, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${entry.username}</td>
      <td>${entry.score}</td>
      <td>${formatTime(elapsedSeconds(entry.timeMs))}</td>
    `;
    leaderboardBody.appendChild(row);
  });
}

function render() {
  renderLevelTrack();
  renderProgress();
  renderStory();
  renderTeamEvidence();
  renderActiveLevel();
  renderFinalState();
  renderLeaderboard();
}

function awardLevelScore(level) {
  const scoring = getScoringProfile();
  const levelSeconds = elapsedSeconds(state.levelElapsedMs);
  const timePenalty = Math.floor(levelSeconds / scoring.levelTimePenaltyStep) * scoring.levelTimePenaltyAmount;
  const perfectBonus = getLevelWrongAttempts(level.id) === 0 && getLevelHintCount(level.id) === 0
    ? scoring.perfectLevelBonus
    : 0;

  const earned = Math.max(60, scoring.correctBase - timePenalty + perfectBonus);
  state.score += earned;
  return earned;
}

function completeRun() {
  const scoring = getScoringProfile();
  state.gameCompleted = true;
  state.score += scoring.finalUnlockBonus;
  leaderboard.push({
    username: getRunLabel(),
    score: state.score,
    timeMs: state.totalElapsedMs
  });
  render();
}

function tickTimers() {
  const now = Date.now();

  if (state.sessionActive && !state.gameCompleted) {
    state.totalElapsedMs = now - state.totalStartTime + state.totalElapsedBeforeRun;
    state.levelElapsedMs = now - state.levelStartTime;
    renderProgress();
  }

  state.lastTickNow = now;
}

showHintButton.addEventListener("click", () => {
  if (!state.sessionActive || state.gameCompleted) {
    return;
  }

  const scoring = getScoringProfile();
  const level = getCurrentLevel();
  const usedHints = getLevelHintCount(level.id);
  const nextHint = level.hints[usedHints];

  if (!nextHint) {
    setFeedback(feedback, "No more hints remain for this level.", "info");
    showHintButton.disabled = true;
    return;
  }

  state.hintsUsed[level.id] = usedHints + 1;
  state.totalHintsUsed += 1;
  state.score = Math.max(0, state.score - scoring.hintPenalty);
  render();
  setFeedback(feedback, `Hint revealed. ${scoring.hintPenalty} points deducted from your score.`, "info");
});

sessionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const playModeInput = sessionForm.querySelector('input[name="playMode"]:checked');
  const playMode = playModeInput ? playModeInput.value : "solo";
  const difficultyInput = sessionForm.querySelector('input[name="difficulty"]:checked');
  const difficulty = difficultyInput ? difficultyInput.value : "medium";
  const teammate = teammateInput.value.trim();
  const teamName = teamNameInput.value.trim();

  if (username.length < 2) {
    setFeedback(sessionFeedback, "Choose a username with at least 2 characters.", "error");
    usernameInput.focus();
    return;
  }

  if (playMode === "team" && teammate.length < 2) {
    setFeedback(sessionFeedback, "Add a second operator for team mode.", "error");
    teammateInput.focus();
    return;
  }

  startRun(username, difficulty, playMode, teammate, teamName);
});

sessionForm.querySelectorAll('input[name="playMode"]').forEach((input) => {
  input.addEventListener("change", () => {
    teamFields.classList.toggle("hidden", !(input.checked && input.value === "team"));
  });
});

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!state.sessionActive || state.gameCompleted) {
    return;
  }

  const scoring = getScoringProfile();
  const level = getCurrentLevel();
  const submitted = normalizeAnswer(answerInput.value);

  if (!submitted) {
    setFeedback(feedback, "Enter an answer before submitting.", "error");
    answerInput.focus();
    return;
  }

  const expectedAnswer = normalizeAnswer(getActiveAnswer(level));

  if (submitted !== expectedAnswer) {
    state.wrongAttempts += 1;
    state.levelWrongAttempts[level.id] = getLevelWrongAttempts(level.id) + 1;
    state.score = Math.max(0, state.score - scoring.wrongAttemptPenalty);
    render();
    setFeedback(
      feedback,
      `Incorrect. ${scoring.wrongAttemptPenalty} points deducted. Re-check the cipher and try again.`,
      "error"
    );
    return;
  }

  const earned = awardLevelScore(level);
  state.solved.push(level.id);
  answerInput.value = "";

  if (state.solved.length === levels.length) {
    state.totalElapsedMs = Date.now() - state.totalStartTime + state.totalElapsedBeforeRun;
    render();
    setFeedback(
      feedback,
      `Level ${level.id} cleared. Fragment "${level.fragment}" recovered. You earned ${earned} points.`,
      "success"
    );
    finalPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  state.currentLevel += 1;
  startLevelTimer();
  render();
  setFeedback(
    feedback,
    `Level ${level.id} cleared. Fragment "${level.fragment}" recovered. You earned ${earned} points.`,
    "success"
  );
});

finalForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!state.sessionActive || state.gameCompleted) {
    return;
  }

  const submitted = normalizeAnswer(finalInput.value).replace(/-/g, "");
  const expected = normalizeAnswer(finalSolution).replace(/-/g, "");

  if (!submitted) {
    setFeedback(finalFeedback, "Enter the vault passphrase.", "error");
    finalInput.focus();
    return;
  }

  if (submitted !== expected) {
    setFeedback(finalFeedback, "Vault rejected. Rebuild the passphrase from the four fragments in level order.", "error");
    return;
  }

  state.totalElapsedMs = Date.now() - state.totalStartTime + state.totalElapsedBeforeRun;
  completeRun();
  setFeedback(
    finalFeedback,
    `Vault unlocked. Null Raven's final note reads: TRUSTYOURANALYSIS. Bonus awarded: ${getScoringProfile().finalUnlockBonus} points.`,
    "success"
  );
  setFeedback(feedback, "Run complete. Your result has been added to the session leaderboard.", "success");
});

retryButton.addEventListener("click", () => {
  resetForRetry();
});

setInterval(tickTimers, 250);
render();