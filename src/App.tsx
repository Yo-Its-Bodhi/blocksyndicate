import { useEffect } from "react";
import { useAppStore } from "./store";
import { Home } from "./components/Home";
import { Setup } from "./components/Setup";
import { Game } from "./components/Game";
import {
  Career,
  HowToPlay,
  Leaderboard,
  Settings,
  Victory,
} from "./components/Screens";
import { playTone, syncSoundscape, unlockAudio } from "./audio";

function useControllerNavigation() {
  useEffect(() => {
    if (!("getGamepads" in navigator)) return;
    let frame = 0;
    let running = false;
    let previous: boolean[] = [];
    const focusables = () =>
      [
        ...document.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled])",
        ),
      ].filter((element) => element.offsetParent !== null);
    const moveFocus = (direction: 1 | -1) => {
      const items = focusables();
      if (!items.length) return;
      const index = Math.max(
        0,
        items.indexOf(document.activeElement as HTMLElement),
      );
      items[(index + direction + items.length) % items.length]!.focus();
    };
    const adjustRange = (direction: 1 | -1) => {
      const input = document.activeElement;
      if (!(input instanceof HTMLInputElement) || input.type !== "range")
        return false;
      const step = Number(input.step || 1);
      const minimum = Number(input.min || 0);
      const maximum = Number(input.max || 100);
      input.value = String(
        Math.max(
          minimum,
          Math.min(maximum, Number(input.value) + step * direction),
        ),
      );
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const tick = () => {
      const pad = [...navigator.getGamepads()].find(Boolean);
      if (pad) {
        document.documentElement.dataset.controller = "true";
        const pressed = pad.buttons.map((button) => button.pressed);
        const rising = (index: number) => pressed[index] && !previous[index];
        if (rising(12)) moveFocus(-1);
        if (rising(13)) moveFocus(1);
        if (rising(14) && !adjustRange(-1)) moveFocus(-1);
        if (rising(15) && !adjustRange(1)) moveFocus(1);
        if (rising(0)) {
          const target = document.activeElement as HTMLElement | null;
          if (target?.matches("button, input")) target.click();
          else focusables()[0]?.focus();
        }
        if (rising(1)) {
          const close = [
            ...document.querySelectorAll<HTMLElement>(
              '[role="dialog"] button[aria-label*="Close"], [role="dialog"] button[aria-label*="Continue"], .drawer-close, .back',
            ),
          ].find((element) => element.offsetParent !== null);
          close?.click();
        }
        previous = pressed;
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("gamepadconnected", start);
    if ([...navigator.getGamepads()].some(Boolean)) start();
    return () => {
      window.removeEventListener("gamepadconnected", start);
      cancelAnimationFrame(frame);
    };
  }, []);
}

export default function App() {
  useControllerNavigation();
  const screen = useAppStore((s) => s.screen);
  const settings = useAppStore((s) => s.settings);
  const mood = useAppStore((s) => s.game?.economy.id ?? "steady");
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(
      settings.reducedMotion,
    );
  }, [settings.reducedMotion]);
  useEffect(() => {
    document.documentElement.dataset.textScale = settings.textScale;
  }, [settings.textScale]);
  useEffect(() => {
    const activate = (event: PointerEvent) => {
      unlockAudio();
      syncSoundscape(settings, mood);
      if ((event.target as Element)?.closest("button"))
        playTone("click", settings.sfx && !settings.muted);
    };
    window.addEventListener("pointerdown", activate, { once: true });
    return () => window.removeEventListener("pointerdown", activate);
  }, []);
  useEffect(
    () => syncSoundscape(settings, mood),
    [settings.music, settings.ambience, settings.muted, mood],
  );
  switch (screen) {
    case "home":
      return <Home />;
    case "setup":
      return <Setup />;
    case "game":
      return <Game />;
    case "leaderboard":
      return <Leaderboard />;
    case "career":
      return <Career />;
    case "how":
      return <HowToPlay />;
    case "settings":
      return <Settings />;
    case "victory":
      return <Victory />;
    default:
      return <Home />;
  }
}
