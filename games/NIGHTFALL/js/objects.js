
import { CONFIG } from "./config.js";

export class WorldObjects {
  constructor() {
    this.objects = [
      {
        id: "crate_1",
        type: "crate",
        name: "Caixa de madeira",
        x: 27 * CONFIG.tileSize,
        y: 34 * CONFIG.tileSize,
        width: 16,
        height: 16,
        item: "scrap",
        amount: 2,
        opened: false
      },
      {
        id: "locker_1",
        type: "locker",
        name: "Armário",
        x: 34 * CONFIG.tileSize,
        y: 33 * CONFIG.tileSize,
        width: 16,
        height: 20,
        item: "battery",
        amount: 25,
        opened: false
      },
      {
        id: "crate_2",
        type: "crate",
        name: "Caixa de suprimentos",
        x: 26 * CONFIG.tileSize,
        y: 37 * CONFIG.tileSize,
        width: 16,
        height: 16,
        item: "food",
        amount: 1,
        opened: false
      }
    ];
  }

  getNearest(player) {
    let nearest = null;
    let nearestDistance = 32;

    const playerX = player.x + player.width / 2;
    const playerY = player.y + player.height / 2;

    for (const object of this.objects) {
      if (object.opened) continue;

      const objectX = object.x + object.width / 2;
      const objectY = object.y + object.height / 2;

      const distance = Math.hypot(
        playerX - objectX,
        playerY - objectY
      );

      if (distance < nearestDistance) {
        nearest = object;
        nearestDistance = distance;
      }
    }

    return nearest;
  }

  loot(object, inventory, dayNight) {
    if (!object || object.opened) return null;

    object.opened = true;

    if (object.item === "battery") {
      dayNight.battery = Math.min(
        100,
        dayNight.battery + object.amount
      );

      return `Bateria +${object.amount}%`;
    }

    if (object.item === "scrap") {
      inventory.scrap += object.amount;
      return `Sucata +${object.amount}`;
    }

    if (object.item === "food") {
      inventory.food += object.amount;
      return `Comida +${object.amount}`;
    }

    return "Nada encontrado";
  }

  draw(ctx, camera) {
    for (const object of this.objects) {
      const x = Math.round(object.x - camera.x);
      const y = Math.round(object.y - camera.y);

      if (
        x < -32 || y < -32 ||
        x > CONFIG.width + 32 ||
        y > CONFIG.height + 32
      ) {
        continue;
      }

      if (object.type === "crate") {
        this.drawCrate(ctx, x, y, object.opened);
      } else {
        this.drawLocker(ctx, x, y, object.opened);
      }
    }
  }

  drawCrate(ctx, x, y, opened) {
    ctx.fillStyle = "#30251d";
    ctx.fillRect(x, y + 3, 16, 13);

    ctx.fillStyle = opened ? "#59432d" : "#80603c";
    ctx.fillRect(x + 1, y + 1, 14, 12);

    ctx.fillStyle = "#a17a4d";
    ctx.fillRect(x + 2, y + 3, 12, 2);

    ctx.fillStyle = "#493522";
    ctx.fillRect(x + 7, y + 1, 2, 12);

    if (opened) {
      ctx.fillStyle = "#17140f";
      ctx.fillRect(x + 3, y + 5, 10, 6);
    }
  }

  drawLocker(ctx, x, y, opened) {
    ctx.fillStyle = "#252c2a";
    ctx.fillRect(x, y, 16, 20);

    ctx.fillStyle = opened ? "#48534d" : "#68756b";
    ctx.fillRect(x + 2, y + 2, 12, 16);

    ctx.fillStyle = "#303a35";
    ctx.fillRect(x + 3, y + 3, 10, 14);

    ctx.fillStyle = "#b5a879";
    ctx.fillRect(x + 10, y + 8, 2, 3);

    if (opened) {
      ctx.fillStyle = "#171c19";
      ctx.fillRect(x + 3, y + 3, 10, 5);
    }
  }
}
