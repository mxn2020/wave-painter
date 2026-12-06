import Phaser from "phaser";
import { nullAds } from "./ads/nullAds";
import { suspend, unlock } from "./audio/tones";
import { PlayScene } from "./game/scene";
import { tune } from "./game/tune";
import shell from "@geenius/shell";
import { initAnalytics } from "./platform/analytics";
import { localPlatform } from "./platform/localPlatform";

shell.init({ gameId: "wave-painter", version: "0.2.0" });
initAnalytics("0.2.0");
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

shell.onPause(() => game.scene.pause("play"));
shell.onResume(() => game.scene.resume("play"));
window.addEventListener("blur", () => {
  suspend();
  game.scene.pause("play");
});
window.addEventListener("focus", () => {
  unlock();
  game.scene.resume("play");
});
shell.loading.done();
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { wpGame: game });

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("play");
  }
});
