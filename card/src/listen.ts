// Listening in: a short clip of a song on the device that shows the card. No player and no queue is touched.

import type { ReactiveController, ReactiveControllerHost } from "lit";

import type { Hass } from "./types";

/** A moment of silence. Played right in the tap, it lets the browser play the clip that arrives later. */
const SILENCE = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";

/** The one clip that sounds on the page, whichever view started it. */
let current: Listening | null = null;

export class Listening implements ReactiveController {
  /** The song being heard or loaded, by its address. */
  uri: string | null = null;
  loading = false;

  private _audio: HTMLAudioElement | null = null;

  constructor(
    private _host: ReactiveControllerHost,
    private _failed: (err: unknown) => void,
  ) {
    _host.addController(this);
  }

  hostDisconnected(): void {
    this.stop();
  }

  /** Start a song's clip, or stop it when it is the one that sounds. Call it straight from the tap. */
  toggle(hass: Hass, uri: string): void {
    const same = this.uri === uri;
    current?.stop();
    if (!same) void this._start(hass, uri);
  }

  stop(): void {
    const audio = this._audio;
    this._audio = null;
    if (current === this) current = null;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (this.uri === null) return;
    this.uri = null;
    this.loading = false;
    this._host.requestUpdate();
  }

  private async _start(hass: Hass, uri: string): Promise<void> {
    const audio = new Audio(SILENCE);
    current = this;
    this._audio = audio;
    this.uri = uri;
    this.loading = true;
    this._host.requestUpdate();
    // Swapping the source ends this play with an error of no interest
    audio.play()?.catch(() => undefined);
    try {
      const clip = await hass.callWS<{ url: string }>({ type: "cloudless_mixtape/library/preview", uri });
      if (this._audio !== audio) return;
      audio.src = hass.hassUrl ? hass.hassUrl(clip.url) : clip.url;
      audio.onended = () => {
        if (this._audio === audio) this.stop();
      };
      await audio.play();
      if (this._audio !== audio) return;
      this.loading = false;
      this._host.requestUpdate();
    } catch (err) {
      if (this._audio !== audio) return;
      this.stop();
      this._failed(err);
    }
  }
}
