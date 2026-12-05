import Phaser from "phaser";
import { nullAds } from "./ads/nullAds";
import { suspend, unlock } from "./audio/tones";
import { PlayScene } from "./game/scene";
import { tune } from "./game/tune";
import { localPlatform } from "./platform/localPlatform";

const ads = nullAds();
const platform = localPlatform();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: tune.viewW,
  height: tune.viewH,
  backgroundColor: "#071422",
  banner: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [PlayScene],
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    suspend();
    game.scene.pause("play");
    return;
  }
  unlock();
  game.scene.resume("play");
});

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("play");
  }
});
