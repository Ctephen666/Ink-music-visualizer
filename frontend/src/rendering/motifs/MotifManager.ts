import type { SceneMotif, SceneMotifDraft } from "./SceneMotif";

export class MotifManager {
  private motifs: SceneMotif[] = [];
  private nextId = 1;

  constructor(private maxCount = 34) {}

  spawn(draft: SceneMotifDraft | SceneMotifDraft[]) {
    const drafts = Array.isArray(draft) ? draft : [draft];

    drafts.forEach((item) => {
      if (this.motifs.length >= this.maxCount) {
        this.removeLowestAlpha();
      }

      this.motifs.push({
        ...item,
        id: item.id ?? `motif-${this.nextId}`,
        age: item.age ?? 0,
        alpha: item.alpha ?? 0,
      });
      this.nextId += 1;
    });
  }

  update(deltaTime: number) {
    this.motifs = this.motifs.map((motif) => {
      const age = motif.age + deltaTime;
      const fadeIn = Math.max(1, motif.fadeIn);
      const fadeOutStart = Math.max(fadeIn, motif.life - motif.fadeOut);
      const inAlpha = Math.min(1, age / fadeIn);
      const outAlpha =
        age > fadeOutStart ? Math.max(0, 1 - (age - fadeOutStart) / Math.max(1, motif.fadeOut)) : 1;

      return {
        ...motif,
        age,
        x: motif.x + motif.driftX * deltaTime,
        y: motif.y + motif.driftY * deltaTime,
        alpha: motif.strength * inAlpha * outAlpha,
      };
    });

    this.removeExpired();
    return this.getMotifs();
  }

  removeExpired() {
    this.motifs = this.motifs.filter((motif) => motif.age < motif.life && motif.alpha >= 0);
  }

  getMotifs() {
    return [...this.motifs].sort((a, b) => a.layer - b.layer);
  }

  getCount() {
    return this.motifs.length;
  }

  private removeLowestAlpha() {
    if (!this.motifs.length) {
      return;
    }

    let indexToRemove = 0;
    for (let index = 1; index < this.motifs.length; index += 1) {
      if (this.motifs[index].alpha < this.motifs[indexToRemove].alpha) {
        indexToRemove = index;
      }
    }
    this.motifs.splice(indexToRemove, 1);
  }
}
