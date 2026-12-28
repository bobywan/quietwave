// Touches multimédia du clavier et de l'écran de verrouillage (Media Session API).

export function brancherMediaSession(actions: { lire(): void; pause(): void }): () => void {
  if (!("mediaSession" in navigator)) return () => {};
  const session = navigator.mediaSession;
  session.metadata = new MediaMetadata({ title: "QuietWave" });
  session.setActionHandler("play", () => actions.lire());
  session.setActionHandler("pause", () => actions.pause());
  return () => {
    session.setActionHandler("play", null);
    session.setActionHandler("pause", null);
  };
}

export function signalerLecture(enLecture: boolean): void {
  if ("mediaSession" in navigator) {
    navigator.mediaSession.playbackState = enLecture ? "playing" : "paused";
  }
}
