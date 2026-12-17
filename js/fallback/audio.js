// Silent stand-in for audio/index.js.
let muted = false;
export const audio = {
  unlock() {}, play() {}, setMusic() {},
  setMuted(b) { muted = !!b; },
  isMuted() { return muted; },
};
