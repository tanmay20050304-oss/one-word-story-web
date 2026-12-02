const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const rooms = new Map();
const objectives = [
  ["Introduce a journey or a place.", ["forest", "village", "mountain", "island", "kingdom", "journey", "road", "city", "castle", "airport"]],
  ["Make the weather affect the story.", ["rain", "storm", "snow", "thunder", "lightning", "flood", "wind", "fog", "sunshine", "hurricane"]],
  ["Introduce technology or science fiction.", ["robot", "spaceship", "cyborg", "android", "laser", "hologram", "ai", "algorithm", "quantum", "computer", "satellite", "drone"]],
  ["Add a romantic element.", ["love", "heart", "kiss", "couple", "wedding", "proposal", "rose", "romance", "forever"]],
  ["Introduce an animal.", ["dragon", "wolf", "cat", "dog", "eagle", "horse", "tiger", "rabbit", "snake", "whale"]],
  ["Introduce danger or a villain.", ["villain", "monster", "attack", "danger", "enemy", "curse", "war", "assassin", "poison"]],
  ["Introduce magic or something supernatural.", ["magic", "wizard", "ghost", "spell", "witch", "portal", "fairy", "demon", "enchanted"]],
  ["Add a funny or silly element.", ["banana", "toaster", "duck", "clown", "pickle", "dancing", "pizza"]],
  ["Bring food or a meal into the story.", ["pizza", "cake", "bread", "soup", "chocolate", "sandwich", "apple", "feast", "cookie", "cheese"]],
  ["Add music or a performance.", ["music", "song", "sing", "dance", "guitar", "piano", "drum", "concert", "band", "melody"]],
  ["Introduce a vehicle or a new way to travel.", ["car", "train", "boat", "bicycle", "bus", "rocket", "ship", "helicopter", "submarine", "taxi"]],
  ["Show an act of friendship or teamwork.", ["friend", "team", "together", "help", "trust", "share", "partner", "ally", "cooperate", "friendship"]],
  ["Take the story underwater.", ["ocean", "underwater", "sea", "coral", "shark", "submarine", "mermaid", "diver", "wave", "treasure"]],
  ["Send someone into space.", ["space", "planet", "moon", "star", "galaxy", "astronaut", "comet", "orbit", "mars", "alien"]],
  ["Bring time travel or the past into the story.", ["time", "future", "past", "clock", "yesterday", "tomorrow", "ancient", "dinosaur", "timeline", "century"]],
  ["Celebrate a special occasion.", ["birthday", "party", "celebrate", "gift", "balloon", "holiday", "festival", "cake", "fireworks", "surprise"]],
  ["Add a plant or something from nature.", ["flower", "tree", "garden", "seed", "leaf", "rose", "forest", "river", "mushroom", "vine"]],
  ["Have someone solve a problem or help another.", ["solve", "help", "rescue", "save", "plan", "answer", "solution", "fix", "discover", "escape"]],
  ["Introduce a disguise or a secret identity.", ["mask", "disguise", "secret", "costume", "identity", "hidden", "spy", "pretend", "cloak", "undercover"]],
  ["Make a dream come true or turn it strange.", ["dream", "sleep", "nightmare", "wish", "imagine", "magic", "cloud", "awake", "fantasy", "wonder"]],
  ["Bring a lost object or person back into the story.", ["lost", "missing", "find", "found", "return", "search", "map", "letter", "key", "home"]]
];
const suddenMissions = [
  ["Sudden mission: Add a color to the story.", ["red", "blue", "green", "yellow", "purple", "black", "white", "gold", "silver", "orange"]],
  ["Sudden mission: Bring in a number.", ["one", "two", "three", "four", "five", "ten", "hundred", "first", "second", "zero"]],
  ["Sudden mission: Add a feeling or emotion.", ["happy", "sad", "afraid", "excited", "angry", "hope", "joy", "lonely", "brave", "surprised"]],
  ["Sudden mission: Mention something cold.", ["ice", "frozen", "cold", "winter", "snow", "chilly", "freezing", "frost", "glacier", "cool"]],
  ["Sudden mission: Introduce a sound.", ["bang", "whisper", "crash", "buzz", "ring", "echo", "roar", "click", "rumble", "silence"]],
  ["Sudden mission: Add something tiny.", ["tiny", "small", "little", "miniature", "ant", "insect", "seed", "speck", "dot", "mini"]],
  ["Sudden mission: Bring in something shiny.", ["shiny", "sparkle", "glitter", "diamond", "mirror", "glow", "bright", "jewel", "crystal", "polished"]],
  ["Sudden mission: Make someone hurry.", ["run", "quick", "fast", "hurry", "rush", "race", "sprint", "dash", "speed", "chase"]],
  ["Sudden mission: Add a word about the night.", ["night", "dark", "midnight", "moonlight", "nocturnal", "dusk", "evening", "shadow", "stars", "bedtime"]],
  ["Sudden mission: Bring in a tool or useful object.", ["key", "rope", "hammer", "lantern", "compass", "map", "ladder", "flashlight", "scissors", "tool"]],
  ["Sudden mission: Add something sweet.", ["sweet", "honey", "candy", "sugar", "syrup", "dessert", "cupcake", "lollipop", "jam", "caramel"]],
  ["Sudden mission: Introduce a word about flying.", ["fly", "flight", "wing", "soar", "glide", "airborne", "hover", "feather", "balloon", "kite"]]
];
const hiddenMissionLevels = [
  [
    ["Hidden mission: Use a precise color.", ["crimson", "turquoise", "indigo", "scarlet", "ivory", "teal"]],
    ["Hidden mission: Add a surprising sound.", ["clang", "murmur", "squeak", "thud", "chirp", "rattle"]],
    ["Hidden mission: Describe a sudden movement.", ["stumble", "leap", "swerve", "crawl", "spin", "dash"]],
    ["Hidden mission: Add a soft or textured material.", ["velvet", "cotton", "leather", "wool", "silk", "linen"]],
    ["Hidden mission: Introduce a distinctive scent.", ["fragrant", "smoky", "perfume", "scent", "aroma", "musty"]],
    ["Hidden mission: Bring in a small water source.", ["spring", "waterfall", "stream", "well", "fountain", "brook"]],
    ["Hidden mission: Add something made by hand.", ["woven", "stitched", "carved", "crafted", "handmade", "embroidered"]],
    ["Hidden mission: Mention a shape or pattern.", ["spiral", "zigzag", "diamond", "pattern", "circular", "striped"]]
  ],
  [
    ["Hidden mission: Introduce an unusual creature.", ["griffin", "narwhal", "axolotl", "phoenix"]],
    ["Hidden mission: Add an old-fashioned object.", ["hourglass", "astrolabe", "monocle", "quill"]],
    ["Hidden mission: Use a word about a secret passage.", ["trapdoor", "tunnel", "passage", "corridor"]],
    ["Hidden mission: Introduce a musical instrument.", ["violin", "cello", "flute", "trumpet", "harp", "oboe"]],
    ["Hidden mission: Add a puzzle or code.", ["riddle", "cipher", "equation", "pattern", "puzzle", "decode"]],
    ["Hidden mission: Bring in an ancient artifact.", ["pharaoh", "pyramid", "relic", "temple", "mosaic", "scroll"]],
    ["Hidden mission: Mention an unusual plant.", ["fern", "cactus", "pollen", "blossom", "acorn", "sapling"]],
    ["Hidden mission: Add an extreme weather event.", ["tornado", "blizzard", "drought", "cyclone", "hailstorm", "monsoon"]]
  ],
  [
    ["Hidden mission: Mention a rare gemstone.", ["alexandrite", "tanzanite"]],
    ["Hidden mission: Add an astronomy term.", ["quasar", "pulsar"]],
    ["Hidden mission: Use a precise, uncommon verb.", ["meander", "oscillate"]],
    ["Hidden mission: Add a geological term.", ["obsidian", "basalt", "geode", "tectonic", "mineral", "magma"]],
    ["Hidden mission: Introduce a chemistry term.", ["isotope", "molecule", "catalyst", "vapor", "element", "solvent"]],
    ["Hidden mission: Add a word about language.", ["syllable", "metaphor", "antonym", "proverb", "rhyme", "alliteration"]],
    ["Hidden mission: Mention a very long period of time.", ["epoch", "eon", "chronicle", "era", "aeon", "millennium"]],
    ["Hidden mission: Introduce an advanced navigation term.", ["azimuth", "sextant", "bearing", "waypoint", "longitude", "latitude"]]
  ]
];
const difficultySettings = {
  easy: { label: "Easy", timerWords: 12, timerDrop: 3, hiddenStartingLevel: 0, hiddenCompletionsPerLevel: 3 },
  moderate: { label: "Moderate", timerWords: 8, timerDrop: 5, hiddenStartingLevel: 1, hiddenCompletionsPerLevel: 2 },
  difficult: { label: "Difficult", timerWords: 5, timerDrop: 5, hiddenStartingLevel: 2, hiddenCompletionsPerLevel: 1 }
};
const twists = [
  "Horror: something becomes frightening.",
  "Comedy: something ridiculous happens.",
  "Sci-Fi: technology changes the situation.",
  "Romance: introduce an emotional connection.",
  "Mystery: something unexplained happens.",
  "Adventure: the characters must travel.",
  "Chaos: the next event must be unexpected."
];

function send(socket, message) {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function addLog(room, message) {
  room.logs.unshift(message);
  room.logs = room.logs.slice(0, 60);
}

function publicPlayer(player) {
  return {
    id: player.id,
    name: player.name,
    bot: player.bot,
    connected: player.bot || Boolean(player.socket),
    score: player.score,
    words: player.words,
    missionComplete: player.missionComplete,
    suddenMissionComplete: player.suddenMissionComplete,
    hiddenMissionsCompleted: player.hiddenMissionsCompleted,
    hiddenMissionComplete: player.hiddenMissionComplete
  };
}

function turnDuration(room) {
  const settings = difficultySettings[room.difficulty];
  return Math.max(10, room.baseTurnSeconds - Math.floor(room.words.length / settings.timerWords) * settings.timerDrop);
}

function difficultyStage(room) {
  return Math.min(Math.floor(room.words.length / difficultySettings[room.difficulty].timerWords) + 1, 5);
}

function assignHiddenMission(player) {
  const settings = difficultySettings[player.difficulty];
  const level = Math.min(
    settings.hiddenStartingLevel + Math.floor(player.hiddenMissionsCompleted / settings.hiddenCompletionsPerLevel),
    hiddenMissionLevels.length - 1
  );
  const allOptions = hiddenMissionLevels.flatMap((options, levelIndex) =>
    options.map((mission, missionIndex) => ({
      id: `${levelIndex}-${missionIndex}`,
      text: mission[0],
      words: mission[1],
      level: levelIndex + 1
    }))
  );
  const unused = allOptions.filter(mission => !player.usedHiddenMissionIds.includes(mission.id));
  const preferred = unused.filter(mission => mission.level >= level + 1);
  const options = preferred.length ? preferred : unused;
  if (!options.length) {
    player.hiddenMission = null;
    return false;
  }
  const selected = options[Math.floor(Math.random() * options.length)];
  player.usedHiddenMissionIds.push(selected.id);
  player.hiddenMission = {
    id: selected.id,
    text: selected.text,
    words: selected.words,
    level: Math.max(selected.level, level + 1)
  };
  player.hiddenMissionComplete = false;
  return true;
}

function roomView(room, player) {
  return {
    type: "state",
    roomId: room.id,
    status: room.status,
    limit: room.limit,
    baseTurnSeconds: room.baseTurnSeconds,
    difficulty: room.difficulty,
    difficultyLabel: difficultySettings[room.difficulty].label,
    stage: difficultyStage(room),
    maxPlayers: room.maxPlayers,
    host: room.hostId === player.id,
    players: room.players.map(publicPlayer),
    words: room.words,
    turn: room.turn,
    twist: room.twist,
    seconds: room.seconds,
    turnDuration: room.turnDuration,
    logs: room.logs,
    mission: player.mission,
    suddenMission: player.suddenMission,
    hiddenMission: player.hiddenMission,
    done: room.done,
    missions: room.done ? room.players.map(({ name, missionComplete, mission, suddenMissionComplete, suddenMission, hiddenMissionsCompleted, hiddenMission, hiddenMissionComplete }) => ({
      name,
      mission: mission.text,
      missionComplete,
      suddenMission: suddenMission?.text || null,
      suddenMissionComplete,
      hiddenMissionsCompleted,
      unfinishedHiddenMission: hiddenMissionComplete ? null : hiddenMission?.text || null
    })) : null
  };
}

function broadcast(room) {
  for (const player of room.players) {
    if (player.socket) send(player.socket, roomView(room, player));
  }
}

function currentPlayer(room) {
  return room.players[room.turn];
}

function clearTurnTimer(room) {
  clearInterval(room.timer);
  clearTimeout(room.botTimer);
  room.timer = null;
  room.botTimer = null;
}

function finish(room, reason) {
  if (room.done) return;
  clearTurnTimer(room);
  room.status = "finished";
  room.done = true;
  for (const player of room.players) {
    let penalty = 0;
    if (!player.missionComplete) penalty += 2;
    if (player.suddenMission && !player.suddenMissionComplete) penalty += 2;
    if (player.hiddenMission && !player.hiddenMissionComplete) penalty += 2;
    if (player.words > 0) player.score += 10;
    if (room.twist) player.score += 20;
    if (penalty > 0) {
      player.score -= penalty;
      addLog(room, `${player.name} received a -${penalty} point penalty for unfinished missions.`);
    }
  }
  addLog(room, reason);
  broadcast(room);
}

function advance(room) {
  if (room.done) return;
  if (room.words.length >= room.limit) {
    finish(room, "Word limit reached.");
    return;
  }
  room.turn = (room.turn + 1) % room.players.length;
  startTurn(room);
}

function addWord(room, player, word) {
  if (room.done || room.status !== "playing" || currentPlayer(room) !== player) return;
  const suddenMissionWasActive = Boolean(player.suddenMission && !player.suddenMissionComplete);
  const hiddenMissionWasActive = Boolean(player.hiddenMission && !player.hiddenMissionComplete);
  room.words.push(word);
  player.words += 1;
  if (!player.missionComplete && player.mission.words.includes(word)) {
    player.missionComplete = true;
    player.score += 50;
    addLog(room, `${player.name} completed a secret objective! +50`);
    if (room.words.length < room.limit) {
      const suddenMission = suddenMissions[Math.floor(Math.random() * suddenMissions.length)];
      player.suddenMission = { id: crypto.randomUUID(), text: suddenMission[0], words: suddenMission[1] };
      addLog(room, `${player.name} unlocked a sudden mission worth +30!`);
    }
  }
  if (suddenMissionWasActive && !player.suddenMissionComplete && player.suddenMission.words.includes(word)) {
    player.suddenMissionComplete = true;
    player.score += 30;
    addLog(room, `${player.name} completed their sudden mission! +30`);
    if (room.words.length < room.limit) {
      if (assignHiddenMission(player)) {
        addLog(room, `${player.name} unlocked a new hidden mission. Each completion earns +5.`);
      } else {
        addLog(room, `${player.name} completed all available hidden missions.`);
      }
    }
  }
  if (hiddenMissionWasActive && !player.hiddenMissionComplete && player.hiddenMission.words.includes(word)) {
    player.hiddenMissionComplete = true;
    player.hiddenMissionsCompleted += 1;
    player.score += 5;
    addLog(room, `${player.name} completed a hidden mission! +5`);
    if (room.words.length < room.limit) {
      if (assignHiddenMission(player)) {
        addLog(room, `${player.name} unlocked a different hidden mission.`);
      } else {
        addLog(room, `${player.name} completed all available hidden missions.`);
      }
    }
  }
  addLog(room, `${player.name} added “${word}”.`);
  if (room.words.length % 8 === 0 && !room.twist) {
    room.twist = twists[Math.floor(Math.random() * twists.length)];
    addLog(room, `Story twist: ${room.twist}`);
  }
  advance(room);
  broadcast(room);
}

function startTurn(room) {
  clearTurnTimer(room);
  if (room.done || room.status !== "playing") return;
  const player = currentPlayer(room);
  room.turnDuration = turnDuration(room);
  room.seconds = room.turnDuration;
  broadcast(room);

  if (player.bot) {
    room.botTimer = setTimeout(() => {
      if (room.done || currentPlayer(room) !== player) return;
      const pool = player.hiddenMission && !player.hiddenMissionComplete
        ? player.hiddenMission.words
        : player.suddenMission && !player.suddenMissionComplete
          ? player.suddenMission.words
        : player.missionComplete
          ? ["the", "strange", "old", "suddenly", "near", "and", "then", "found", "inside"]
          : player.mission.words;
      addWord(room, player, pool[Math.floor(Math.random() * pool.length)]);
    }, 750);
    return;
  }

  room.timer = setInterval(() => {
    if (room.done || currentPlayer(room) !== player) {
      clearTurnTimer(room);
      return;
    }
    room.seconds -= 1;
    if (room.seconds <= 0) {
      addLog(room, `${player.name} ran out of time and skipped.`);
      advance(room);
    } else {
      broadcast(room);
    }
  }, 1000);
}

function error(socket, message) {
  send(socket, { type: "error", message });
}

function cleanName(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, 24);
}

function generateRoomId() {
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (rooms.size >= alphabet.length ** 4) return null;
  let id;
  do {
    id = Array.from({ length: 4 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
  } while (rooms.has(id));
  return id;
}

function attachPlayer(socket, room, name, reconnectKey) {
  let player = reconnectKey && room.players.find(candidate => candidate.reconnectKey === reconnectKey && !candidate.bot);
  if (player) {
    if (player.socket && player.socket !== socket) player.socket.close();
    player.socket = socket;
  } else {
    if (room.status !== "lobby") throw new Error("This game has already started.");
    if (room.players.length >= room.maxPlayers) throw new Error("This room is full.");
    player = {
      id: crypto.randomUUID(),
      reconnectKey: crypto.randomUUID(),
      name,
      bot: false,
      socket,
      score: 0,
      words: 0,
      missionComplete: false,
      mission: null,
      suddenMission: null,
      suddenMissionComplete: false,
      hiddenMission: null,
      hiddenMissionComplete: false,
      hiddenMissionsCompleted: 0,
      usedHiddenMissionIds: [],
      difficulty: room.difficulty
    };
    room.players.push(player);
  }
  socket.player = player;
  socket.room = room;
  send(socket, { type: "joined", roomId: room.id, playerId: player.id, reconnectKey: player.reconnectKey });
  broadcast(room);
  return player;
}

function handleMessage(socket, message) {
  if (!message || typeof message !== "object" || typeof message.type !== "string") {
    error(socket, "Invalid request.");
    return;
  }

  if (message.type === "create") {
    if (socket.room) return error(socket, "You are already in a room.");
    const name = cleanName(message.name);
    const maxPlayers = Number(message.maxPlayers);
    const limit = Number(message.limit);
    const baseTurnSeconds = Number(message.turnSeconds);
    const difficulty = String(message.difficulty || "");
    if (!name) return error(socket, "Enter your name first.");
    if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 6) return error(socket, "Choose between 2 and 6 players.");
    if (![30, 40, 50].includes(limit)) return error(socket, "Choose a valid story limit.");
    if (!Number.isInteger(baseTurnSeconds) || baseTurnSeconds < 10 || baseTurnSeconds > 120) return error(socket, "Choose a turn timer between 10 and 120 seconds.");
    if (!Object.hasOwn(difficultySettings, difficulty)) return error(socket, "Choose Easy, Moderate, or Difficult game difficulty.");

    const id = generateRoomId();
    if (!id) return error(socket, "All four-character room codes are in use. Try again later.");
    const room = {
      id, hostId: null, maxPlayers, limit, baseTurnSeconds, difficulty, status: "lobby", players: [],
      words: [], turn: 0, twist: null, seconds: 30, done: false,
      logs: ["Room created. Share the room code or add bots."], timer: null, botTimer: null
    };
    rooms.set(id, room);
    const player = attachPlayer(socket, room, name);
    room.hostId = player.id;
    return broadcast(room);
  }

  if (message.type === "join") {
    if (socket.room) return error(socket, "You are already in a room.");
    const roomId = String(message.roomId || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(roomId)) return error(socket, "Enter the four-character room code provided by the host.");
    const room = rooms.get(roomId);
    if (!room) return error(socket, "Room not found. Check the room code.");
    const name = cleanName(message.name);
    if (!name) return error(socket, "Enter your name first.");
    try {
      attachPlayer(socket, room, name, typeof message.reconnectKey === "string" ? message.reconnectKey : null);
    } catch (e) {
      error(socket, e.message);
    }
    return;
  }

  const room = socket.room;
  const player = socket.player;
  if (!room || !player || player.socket !== socket) return error(socket, "Join a room first.");

  if (message.type === "addBot") {
    if (room.hostId !== player.id || room.status !== "lobby") return error(socket, "Only the host can add bots in the lobby.");
    if (room.players.length >= room.maxPlayers) return error(socket, "The room is full.");
    room.players.push({
      id: crypto.randomUUID(),
      name: `Bot ${room.players.filter(candidate => candidate.bot).length + 1}`,
      bot: true,
      socket: null,
      score: 0,
      words: 0,
      missionComplete: false,
      mission: null,
      suddenMission: null,
      suddenMissionComplete: false,
      hiddenMission: null,
      hiddenMissionComplete: false,
      hiddenMissionsCompleted: 0,
      usedHiddenMissionIds: [],
      difficulty: room.difficulty
    });
    addLog(room, "Host added a bot.");
    return broadcast(room);
  }

  if (message.type === "start") {
    if (room.hostId !== player.id || room.status !== "lobby") return error(socket, "Only the host can start this room.");
    if (room.players.length < 2) return error(socket, "Add at least one more player or bot before starting.");
    const available = [...objectives];
    for (const candidate of room.players) {
      if (!candidate.mission) {
        const selected = available.splice(Math.floor(Math.random() * available.length), 1)[0]
          || objectives[Math.floor(Math.random() * objectives.length)];
        candidate.mission = { text: selected[0], words: selected[1] };
      }
      candidate.suddenMission = null;
      candidate.suddenMissionComplete = false;
      candidate.hiddenMission = null;
      candidate.hiddenMissionComplete = false;
      candidate.hiddenMissionsCompleted = 0;
      candidate.usedHiddenMissionIds = [];
    }
    room.status = "playing";
    addLog(room, "Game started. Secret missions assigned.");
    startTurn(room);
    return;
  }

  if (message.type === "word") {
    const word = typeof message.word === "string" ? message.word.trim().toLowerCase() : "";
    if (!/^[a-z0-9'-]{1,30}$/.test(word)) return error(socket, "Enter exactly one word using letters, numbers, apostrophes, or hyphens.");
    if (room.done || room.status !== "playing") return error(socket, "The game is not accepting words right now.");
    if (currentPlayer(room) !== player) return error(socket, "It is not your turn. Your word is still in the input.");
    return addWord(room, player, word);
  }

  if (message.type === "skip") {
    if (room.done || room.status !== "playing" || currentPlayer(room) !== player) return error(socket, "It is not your turn.");
    addLog(room, `${player.name} skipped their turn.`);
    advance(room);
    broadcast(room);
    return;
  }

  if (message.type === "twist") {
    if (room.done || room.status !== "playing" || currentPlayer(room) !== player) return error(socket, "Only the player whose turn it is can add a twist.");
    room.twist = twists[Math.floor(Math.random() * twists.length)];
    addLog(room, `Story twist: ${room.twist}`);
    return broadcast(room);
  }

  if (message.type === "end") {
    if (room.hostId !== player.id || room.status !== "playing") return error(socket, "Only the host can end the game.");
    return finish(room, "The host ended the game.");
  }

  error(socket, "Unknown request.");
}

const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;
  if (pathname === "/health") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ status: "ok" }));
    return;
  }
  const requestedFile = pathname === "/" || pathname === "/index.html" ? "index.html" : null;
  if (!requestedFile) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  fs.readFile(path.join(ROOT, requestedFile), (readError, contents) => {
    if (readError) {
      response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end("Unable to load the game.");
      return;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(contents);
  });
});

const websocketServer = new WebSocketServer({ server });
websocketServer.on("connection", socket => {
  socket.on("message", data => {
    let message;
    try {
      message = JSON.parse(data.toString());
    } catch {
      error(socket, "Request must be valid JSON.");
      return;
    }
    handleMessage(socket, message);
  });
  socket.on("close", () => {
    const { room, player } = socket;
    if (room && player && player.socket === socket) {
      player.socket = null;
      broadcast(room);
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`One Word Story server listening on http://localhost:${PORT}`);
});

function shutdown() {
  for (const room of rooms.values()) clearTurnTimer(room);
  websocketServer.close();
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
