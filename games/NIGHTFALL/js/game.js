
import { CONFIG } from "./config.js";
import { GameMap } from "./map.js";
import { Player } from "./player.js";
import { Camera } from "./camera.js";
import { DayNight } from "./daynight.js";
import { WorldObjects } from "./objects.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.canvas.width = CONFIG.width;
    this.canvas.height = CONFIG.height;

    this.map = new GameMap();

    this.player = new Player(
      30 * CONFIG.tileSize + 24,
      33 * CONFIG.tileSize
    );

    this.camera = new Camera();
    this.dayNight = new DayNight();
    this.worldObjects = new WorldObjects();

this.inventory = {
  scrap: 0,
  food: 0
};

this.inventoryElement =
  document.getElementById("inventory-status");

this.interactionElement =
  document.getElementById("interaction-prompt");

    this.keys = {};
    this.lastTime = 0;
    this.running = false;

    this.statusElement = document.getElementById("status");
    this.clockElement = document.getElementById("clock");
    this.lanternElement = document.getElementById("lantern-status");

    this.setupInput();
  }

  
setupInput() {
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
      ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
      event.preventDefault();
    }

    if (key === "f" && !event.repeat) {
      this.dayNight.toggleLantern();
    }

    if (key === "e" && !event.repeat) {
  this.interactNearby();
}

    this.keys[key] = true;
  });

  window.addEventListener("keyup", event => {
    this.keys[event.key.toLowerCase()] = false;
  });

  window.addEventListener("blur", () => {
    this.keys = {};
  });

  // Analógico virtual.
  const joystick = document.getElementById("joystick");
  const knob = document.getElementById("joystick-knob");

  let activePointer = null;

  const updateJoystick = event => {
    const rect = joystick.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxDistance = 32;
    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {
      dx = (dx / distance) * maxDistance;
      dy = (dy / distance) * maxDistance;
    }

    knob.style.transform = `translate(${dx}px, ${dy}px)`;

    this.keys["w"] = dy < -8;
    this.keys["s"] = dy > 8;
    this.keys["a"] = dx < -8;
    this.keys["d"] = dx > 8;
  };

  const releaseJoystick = () => {
    activePointer = null;

    this.keys["w"] = false;
    this.keys["s"] = false;
    this.keys["a"] = false;
    this.keys["d"] = false;

    knob.style.transform = "translate(0px, 0px)";
  };

  joystick.addEventListener("pointerdown", event => {
    if (activePointer !== null) return;

    activePointer = event.pointerId;
    joystick.setPointerCapture(event.pointerId);

    updateJoystick(event);
  });

  joystick.addEventListener("pointermove", event => {
    if (event.pointerId !== activePointer) return;

    updateJoystick(event);
  });

  joystick.addEventListener("pointerup", event => {
    if (event.pointerId === activePointer) {
      releaseJoystick();
    }
  });

  joystick.addEventListener("pointercancel", releaseJoystick);

  // Botão mobile da lanterna.
  const lanternButton = document.getElementById("mobile-lantern");

  lanternButton.addEventListener("pointerdown", event => {
    event.preventDefault();
    this.dayNight.toggleLantern();
  });

  // Botão mobile de corrida.
const runButton = document.getElementById("mobile-run");

runButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  runButton.setPointerCapture(event.pointerId);
  this.keys["shift"] = true;
});

const stopRunning = () => {
  this.keys["shift"] = false;
};

runButton.addEventListener("pointerup", stopRunning);
runButton.addEventListener("pointercancel", stopRunning);
runButton.addEventListener("lostpointercapture", stopRunning);
}

showMessage(message) {
  this.interactionElement.textContent = message;
  this.interactionElement.classList.add("visible");

  clearTimeout(this.messageTimeout);

  this.messageTimeout = setTimeout(() => {
    this.interactionElement.classList.remove("visible");
  }, 4000);
}

interactNearby() {
  const object = this.worldObjects.getNearest(this.player);

  if (!object) {
    this.showMessage("NENHUM OBJETO POR PERTO");
    return;
  }

  const result = this.worldObjects.loot(
    object,
    this.inventory,
    this.dayNight
  );

  console.log("Resultado da coleta:", result);

  if (result) {
    this.showMessage(result);
  } else {
    this.showMessage("NÃO FOI POSSÍVEL COLETAR");
  }
}

  start() {
    if (this.running) return;

    this.running = true;
    requestAnimationFrame(time => this.loop(time));
  }

  loop(timestamp) {
    if (!this.running) return;

    const deltaTime = this.lastTime
      ? Math.min((timestamp - this.lastTime) / 1000, 0.05)
      : 0;

    this.lastTime = timestamp;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(time => this.loop(time));
  }

  update(deltaTime) {
    this.player.update(deltaTime, this.keys, this.map);

    this.dayNight.update(deltaTime);

    this.camera.follow(this.player, this.map);

    this.updateHUD();
  }

  updateHUD() {
  this.statusElement.textContent =
    `DIA ${this.dayNight.dayNumber} | ${this.dayNight.getPhaseName()}`;

  this.clockElement.textContent =
    this.dayNight.getClock();

  this.lanternElement.textContent =
    `LANTERNA: ${Math.ceil(this.dayNight.battery)}%`;

  this.inventoryElement.textContent =
    `SUCATA: ${this.inventory.scrap} | COMIDA: ${this.inventory.food}`;

  const nearbyObject = this.worldObjects.getNearest(this.player);

  this.interactionElement.textContent = nearbyObject
    ? `E - INVESTIGAR ${nearbyObject.name.toUpperCase()}`
    : "";
}

  render() {
  const ctx = this.ctx;

  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);

  this.map.draw(ctx, this.camera);
  this.worldObjects.draw(ctx, this.camera);
  this.player.draw(ctx, this.camera);

  this.dayNight.draw(ctx, this.player, this.camera);
}
}
