import { DiscordSDK } from "https://esm.sh/@discord/embedded-app-sdk@1.8.0";

const statusEl = document.getElementById("status");
const authorizeBtn = document.getElementById("authorizeBtn");
const speakerNameEl = document.getElementById("speakerName");
const sceneTitleEl = document.getElementById("sceneTitle");
const lineTextEl = document.getElementById("lineText");
const voiceCueEl = document.getElementById("voiceCue");
const choicesEl = document.getElementById("choices");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");
const portraitEl = document.getElementById("portrait");
const stageBackdropEl = document.getElementById("stageBackdrop");

const CLIENT_ID = "YOUR_DISCORD_APPLICATION_ID";
const REDIRECT_URI = window.location.origin;

const fallbackStory = {
  start: "opening",
  nodes: {
    opening: {
      scene: "Midnight Platform",
      backdrop: "linear-gradient(180deg, #5b6fb7, #1c1f3b)",
      speaker: "Host",
      portrait: "#6f86ff",
      text: "Welcome aboard. Tonight is a voice-acted mystery made just for friends.",
      voiceCue: "Actor cue: warm tone, medium pace.",
      next: "rules",
    },
    rules: {
      scene: "Midnight Platform",
      backdrop: "linear-gradient(180deg, #5b6fb7, #1c1f3b)",
      speaker: "Host",
      portrait: "#6f86ff",
      text: "Pick your character voice and keep each response dramatic and short.",
      voiceCue: "Actor cue: emphasize 'dramatic and short'.",
      choices: [
        { label: "Start with interrogation", to: "interrogation" },
        { label: "Start with exploration", to: "exploration" },
      ],
    },
    interrogation: {
      scene: "Dining Car",
      backdrop: "linear-gradient(180deg, #7d4d7c, #291f32)",
      speaker: "Detective",
      portrait: "#d088ff",
      text: "I need statements now. Who saw the missing key last?",
      voiceCue: "Actor cue: firm tone with urgency.",
      choices: [
        { label: "Question the musician", to: "musician" },
        { label: "Question the engineer", to: "engineer" },
      ],
    },
    exploration: {
      scene: "Storage Car",
      backdrop: "linear-gradient(180deg, #4c726f, #1a3335)",
      speaker: "Narrator",
      portrait: "#70c7be",
      text: "Crates rattle as the train turns. A silver pass glints under a box.",
      voiceCue: "Actor cue: slower pace, suspenseful.",
      next: "clueFound",
    },
    musician: {
      scene: "Dining Car",
      backdrop: "linear-gradient(180deg, #7d4d7c, #291f32)",
      speaker: "Musician",
      portrait: "#ff9fc5",
      text: "I heard a door slam before the lights flickered. That's all I know.",
      voiceCue: "Actor cue: nervous, shaky confidence.",
      next: "clueFound",
    },
    engineer: {
      scene: "Engine Room",
      backdrop: "linear-gradient(180deg, #6e4f3b, #2d1d16)",
      speaker: "Engineer",
      portrait: "#f2b27d",
      text: "The emergency brakes were primed, but I did not touch them.",
      voiceCue: "Actor cue: defensive, then soften.",
      next: "clueFound",
    },
    clueFound: {
      scene: "Hallway",
      backdrop: "linear-gradient(180deg, #495f8f, #1c243e)",
      speaker: "Narrator",
      portrait: "#85a2ff",
      text: "You gather two clues: a silver pass and a broken metronome spring.",
      voiceCue: "Actor cue: confident reveal.",
      choices: [
        { label: "Accuse the musician", to: "endingA" },
        { label: "Accuse the engineer", to: "endingB" },
      ],
    },
    endingA: {
      scene: "Final Reveal",
      backdrop: "linear-gradient(180deg, #8f4163, #311626)",
      speaker: "Host",
      portrait: "#ff8eb0",
      text: "Twist! The musician planted a fake clue to hide a birthday surprise.",
      voiceCue: "Actor cue: playful reveal.",
      end: true,
    },
    endingB: {
      scene: "Final Reveal",
      backdrop: "linear-gradient(180deg, #6f5e39, #2d2414)",
      speaker: "Host",
      portrait: "#ffd178",
      text: "Twist! The engineer locked the car while preparing the finale gift.",
      voiceCue: "Actor cue: warm ending with laughter.",
      end: true,
    },
  },
};

let story = fallbackStory;
let currentNodeId = story.start;

function setStatus(message) {
  statusEl.textContent = message;
}

function isValidStory(candidate) {
  if (!candidate || typeof candidate !== "object") return false;
  if (typeof candidate.start !== "string") return false;
  if (!candidate.nodes || typeof candidate.nodes !== "object") return false;
  if (!candidate.nodes[candidate.start]) return false;

  for (const nodeId of Object.keys(candidate.nodes)) {
    const node = candidate.nodes[nodeId];
    if (!node || typeof node !== "object") return false;
    if (typeof node.scene !== "string") return false;
    if (typeof node.speaker !== "string") return false;
    if (typeof node.text !== "string") return false;
    if (typeof node.voiceCue !== "string") return false;
    if (typeof node.backdrop !== "string") return false;
    if (typeof node.portrait !== "string") return false;

    if (node.next && !candidate.nodes[node.next]) return false;
    if (node.choices) {
      if (!Array.isArray(node.choices)) return false;
      for (const choice of node.choices) {
        if (!choice || typeof choice !== "object") return false;
        if (typeof choice.label !== "string" || typeof choice.to !== "string") {
          return false;
        }
        if (!candidate.nodes[choice.to]) return false;
      }
    }
  }

  return true;
}

async function loadStory() {
  try {
    const response = await fetch("/story.json", { cache: "no-store" });
    if (!response.ok) {
      setStatus("Using built-in story. story.json was not found.");
      return;
    }

    const loadedStory = await response.json();
    if (!isValidStory(loadedStory)) {
      setStatus("Using built-in story. story.json format is invalid.");
      return;
    }

    story = loadedStory;
    currentNodeId = story.start;
    setStatus("Loaded story.json successfully.");
  } catch (error) {
    setStatus("Using built-in story. story.json failed to load.");
  }
}

function renderNode(nodeId) {
  const node = story.nodes[nodeId];
  if (!node) {
    lineTextEl.textContent = "Story node missing.";
    return;
  }

  currentNodeId = nodeId;
  sceneTitleEl.textContent = node.scene;
  speakerNameEl.textContent = node.speaker;
  lineTextEl.textContent = node.text;
  voiceCueEl.textContent = node.voiceCue || "";
  portraitEl.style.background = node.portrait || "#6070c9";
  stageBackdropEl.style.background =
    node.backdrop || "linear-gradient(180deg, #3a4a74, #1d2136)";

  choicesEl.innerHTML = "";
  if (node.choices?.length) {
    for (const choice of node.choices) {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = choice.label;
      btn.addEventListener("click", () => renderNode(choice.to));
      choicesEl.appendChild(btn);
    }
  }

  nextBtn.disabled = !node.next;
}

async function init() {
  await loadStory();

  if (!CLIENT_ID || CLIENT_ID === "YOUR_DISCORD_APPLICATION_ID") {
    if (statusEl.textContent.includes("Loaded story.json")) {
      setStatus("Loaded story.json. Discord App ID not set (browser mode).");
    } else {
      setStatus("Discord App ID not set. VN works in local browser mode.");
    }
    authorizeBtn.disabled = true;
  } else {
    try {
      const sdk = new DiscordSDK(CLIENT_ID);
      await sdk.ready();
      setStatus("Discord SDK ready. You can authorize now.");
      authorizeBtn.disabled = false;

      authorizeBtn.addEventListener("click", async () => {
        try {
          const auth = await sdk.commands.authorize({
            client_id: CLIENT_ID,
            response_type: "code",
            state: "",
            prompt: "none",
            scope: ["identify", "guilds", "applications.commands"],
          });

          const tokenRes = await fetch("/api/token", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              code: auth.code,
              redirect_uri: REDIRECT_URI,
            }),
          });

          if (!tokenRes.ok) {
            const errorBody = await tokenRes.text();
            throw new Error(`Token exchange failed: ${errorBody}`);
          }

          const tokenData = await tokenRes.json();
          await sdk.commands.authenticate({
            access_token: tokenData.access_token,
          });
          setStatus("Authorized and authenticated in Discord Activity.");
        } catch (err) {
          setStatus(`Auth error: ${err.message}`);
        }
      });
    } catch (err) {
      setStatus(`SDK init failed: ${err.message}`);
      authorizeBtn.disabled = true;
    }
  }

  nextBtn.addEventListener("click", () => {
    const node = story.nodes[currentNodeId];
    if (node?.next) {
      renderNode(node.next);
    }
  });

  restartBtn.addEventListener("click", () => {
    renderNode(story.start);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const node = story.nodes[currentNodeId];
      if (node?.next) {
        renderNode(node.next);
      }
    }
  });

  renderNode(story.start);
}

init();
