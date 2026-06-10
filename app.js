const connectButton = document.querySelector("#connectButton");
const disconnectButton = document.querySelector("#disconnectButton");
const clearButton = document.querySelector("#clearButton");
const baudRateSelect = document.querySelector("#baudRate");
const connectionState = document.querySelector("#connectionState");
const lastMessage = document.querySelector("#lastMessage");
const lastSeen = document.querySelector("#lastSeen");
const currentAction = document.querySelector("#currentAction");
const robotIcon = document.querySelector("#robotIcon");
const rightTurns = document.querySelector("#rightTurns");
const leftTurns = document.querySelector("#leftTurns");
const obstacles = document.querySelector("#obstacles");
const log = document.querySelector("#log");

let port;
let reader;
let keepReading = false;
let buffer = "";
let stats = {
  right: 0,
  left: 0,
  obstacles: 0,
};

const actionMap = [
  { match: "INICIO", label: "INICIO", className: "ready" },
  { match: "Avanzando", label: "AVANZANDO", className: "moving" },
  { match: "Detenido", label: "DETENIDO", className: "stopped" },
  { match: "Girando a la derecha", label: "GIRO DERECHA", className: "turning-right" },
  { match: "Girando a la izquierda", label: "GIRO IZQUIERDA", className: "turning-left" },
];

function setConnection(text, connected) {
  connectionState.textContent = text;
  connectButton.disabled = connected;
  disconnectButton.disabled = !connected;
  baudRateSelect.disabled = connected;
}

function setAction(label, className) {
  currentAction.textContent = label;
  robotIcon.className = `robot-icon ${className}`;
}

function updateStats() {
  rightTurns.textContent = stats.right;
  leftTurns.textContent = stats.left;
  obstacles.textContent = stats.obstacles;
}

function stamp() {
  return new Date().toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function appendLog(message, kind = "data") {
  const row = document.createElement("div");
  row.className = `log-row ${kind}`;
  row.innerHTML = `<time>${stamp()}</time><span></span>`;
  row.querySelector("span").textContent = message;
  log.prepend(row);

  while (log.children.length > 250) {
    log.lastElementChild.remove();
  }
}

function parseMessage(rawMessage) {
  const message = rawMessage.trim();
  if (!message) return;

  lastMessage.textContent = message;
  lastSeen.textContent = stamp();
  appendLog(message);

  const action = actionMap.find((item) => message.includes(item.match));
  if (action) {
    setAction(action.label, action.className);
  }

  if (message.includes("Girando a la derecha")) {
    stats.right += 1;
  }

  if (message.includes("Girando a la izquierda")) {
    stats.left += 1;
  }

  if (message.toLowerCase().includes("objeto") || message.toLowerCase().includes("obstaculo")) {
    stats.obstacles += 1;
    setAction("ESQUIVANDO", "avoiding");
  }

  updateStats();
}

function consumeText(text) {
  buffer += text;
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop() ?? "";
  lines.forEach(parseMessage);
}

async function connect() {
  if (!("serial" in navigator)) {
    appendLog("Tu navegador no soporta Web Serial. Usa Chrome o Edge.", "error");
    setConnection("Web Serial no disponible", false);
    return;
  }

  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: Number(baudRateSelect.value) });

    keepReading = true;
    buffer = "";
    setConnection("Conectado", true);
    setAction("CONECTADO", "ready");
    appendLog(`Puerto abierto a ${baudRateSelect.value} baudios`, "system");

    const decoder = new TextDecoder();

    while (port.readable && keepReading) {
      reader = port.readable.getReader();
      try {
        while (keepReading) {
          const { value, done } = await reader.read();
          if (done) break;
          consumeText(decoder.decode(value, { stream: true }));
        }
      } finally {
        reader.releaseLock();
      }
    }
  } catch (error) {
    appendLog(error.message || "No se pudo abrir el puerto.", "error");
    await disconnect();
  }
}

async function disconnect() {
  keepReading = false;

  try {
    if (reader) {
      await reader.cancel();
      reader = undefined;
    }
  } catch {
    reader = undefined;
  }

  try {
    if (port) {
      await port.close();
      port = undefined;
    }
  } catch (error) {
    appendLog(error.message || "No se pudo cerrar el puerto.", "error");
  }

  setConnection("Sin conectar", false);
  setAction("ESPERANDO", "waiting");
}

connectButton.addEventListener("click", connect);
disconnectButton.addEventListener("click", disconnect);
clearButton.addEventListener("click", () => {
  log.innerHTML = "";
  stats = { right: 0, left: 0, obstacles: 0 };
  updateStats();
  lastMessage.textContent = "Esperando datos";
  lastSeen.textContent = "--:--:--";
});

setConnection("Sin conectar", false);
updateStats();
