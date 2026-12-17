import {ARCHIVE_CHAPTER_IDS, computeScrollAcousticState} from './audioConfig';
import type {AmbientEngine} from './ambientEngine';
import type {InteractionEngine} from './interactionEngine';

export class ScrollAudioBridge {
  private ambient: AmbientEngine;
  private interaction: InteractionEngine;
  private lastScrollY = 0;
  private lastTimestampMs = 0;
  private highestChapterReached = 0;
  private lastChapterCueAtMs = 0;
  private decayTimerId = 0;
  private active = false;

  constructor(ambient: AmbientEngine, interaction: InteractionEngine) {
    this.ambient = ambient;
    this.interaction = interaction;
  }

  public setActive(active: boolean): void {
    this.active = active;
    if (!active) {
      window.clearTimeout(this.decayTimerId);
      this.ambient.applyScrollModulation(0, 0);
    }
  }

  public resetProgression(): void {
    this.highestChapterReached = 0;
    this.lastScrollY = 0;
    this.lastTimestampMs = 0;
    this.ambient.applyScrollModulation(0, 0);
  }

  public handleScroll(scrollY: number, scrollHeight: number, innerHeight: number): void {
    if (!this.active) {
      return;
    }

    const nowMs = performance.now();
    const dtSec = this.lastTimestampMs > 0 ? Math.max(0.016, (nowMs - this.lastTimestampMs) / 1000) : 0.05;
    const velocity = this.lastTimestampMs > 0 ? (scrollY - this.lastScrollY) / dtSec : 0;

    this.lastScrollY = scrollY;
    this.lastTimestampMs = nowMs;

    const maxScroll = Math.max(1, scrollHeight - innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
    const chapterIndex = this.detectCurrentChapter(innerHeight);

    const acoustic = computeScrollAcousticState({
      scrollProgress,
      velocityPxPerSec: velocity,
      chapterIndex,
      highestChapterReached: this.highestChapterReached,
      lastChapterCueAtMs: this.lastChapterCueAtMs,
      nowMs,
    });

    this.highestChapterReached = acoustic.nextHighestChapterReached;
    this.lastChapterCueAtMs = acoustic.nextLastChapterCueAtMs;

    this.ambient.applyScrollModulation(acoustic.breezeBoost, acoustic.filterShiftHz);

    if (acoustic.shouldTriggerChapterCue) {
      this.interaction.trigger('chapter-enter', {chapterIndex});
    }

    // Smoothly return breeze modulation to calm stillness shortly after scrolling stops
    window.clearTimeout(this.decayTimerId);
    this.decayTimerId = window.setTimeout(() => {
      this.ambient.applyScrollModulation(0, 0);
    }, 320);
  }

  private detectCurrentChapter(innerHeight: number): number {
    if (typeof document === 'undefined') {
      return 0;
    }
    const probeY = innerHeight * 0.42;
    let activeIdx = 0;
    for (let i = 0; i < ARCHIVE_CHAPTER_IDS.length; i++) {
      const el = document.getElementById(ARCHIVE_CHAPTER_IDS[i]);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= probeY) {
        activeIdx = i;
      }
    }
    return activeIdx;
  }

  public dispose(): void {
    window.clearTimeout(this.decayTimerId);
  }
}
