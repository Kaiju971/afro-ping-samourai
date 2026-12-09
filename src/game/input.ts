// import { ALT_KEYS, getSettings, type ActionId } from './settings'

// // Clavier + souris. Les touches sont celles des réglages (modifiables) + des touches de secours (flèches...).
// export class Input {
//   private down = new Set<string>()
//   pressJump = false; pressAtk = false; pressDash = false; pressReset = false; pressConfirm = false
//   pressKunai = false; pressTab = false; tabBack = false; pressDigit = 0; pressSpecial = false

//   private held(a: ActionId) {
//     return this.down.has(getSettings().keys[a]) || ALT_KEYS[a].some(c => this.down.has(c))
//   }
//   get l() { return this.held('left') }
//   get r() { return this.held('right') }
//   get j() { return this.held('jump') }
//   get d() { return this.held('down') }
//   get p() { return this.held('parry') }
//   get dir() { return (this.r ? 1 : 0) - (this.l ? 1 : 0) }

//   private press(code: string) {
//     const k = getSettings().keys
//     const is = (a: ActionId) => k[a] === code || ALT_KEYS[a].includes(code)
//     if (is('jump')) this.pressJump = true
//     if (is('attack')) this.pressAtk = true
//     if (is('dash')) this.pressDash = true
//     if (is('kunai')) this.pressKunai = true
//     if (is('special')) this.pressSpecial = true
//     if (code === 'Tab') this.pressTab = true
//     const dg = /^(?:Digit|Numpad)([1-5])$/.exec(code)
//     if (dg) this.pressDigit = Number(dg[1])
//     if (code === 'KeyR') this.pressReset = true
//     if (code === 'Enter') this.pressConfirm = true
//   }

//   private onKeyDown = (e: KeyboardEvent) => {
//     if (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow')) e.preventDefault()
//     // Chiffres et touches de "recherche rapide" : sur un clavier AZERTY la touche « 4 » donne ' (apostrophe), et Firefox ouvre alors
//     // sa recherche rapide de liens. On empêche le navigateur de réagir pendant le jeu (sauf avec Cmd / Ctrl / Alt).
//     else if (!e.ctrlKey && !e.metaKey && !e.altKey && (/^(Digit|Numpad)\d$/.test(e.code) || e.code === 'Quote' || e.code === 'Slash')) e.preventDefault()
//     if (e.code === 'Tab') this.tabBack = e.shiftKey // Maj+Tab : technique précédente
//     if (!e.repeat) this.press(e.code)
//     this.down.add(e.code)
//   }
//   private onKeyUp = (e: KeyboardEvent) => { this.down.delete(e.code) }
//   private onMouseDown = (e: MouseEvent) => {
//     if ((e.target as HTMLElement).tagName !== 'CANVAS') return // les clics sur les boutons / écrans ne comptent pas
//     e.preventDefault()
//     const code = `Mouse${e.button}`
//     this.down.add(code); this.press(code)
//   }
//   private onMouseUp = (e: MouseEvent) => { this.down.delete(`Mouse${e.button}`) }
//   private onContext = (e: Event) => { if ((e.target as HTMLElement).tagName === 'CANVAS') e.preventDefault() }
//   private onBlur = () => { this.down.clear() }

//   attach() {
//     addEventListener('keydown', this.onKeyDown); addEventListener('keyup', this.onKeyUp)
//     addEventListener('mousedown', this.onMouseDown); addEventListener('mouseup', this.onMouseUp)
//     addEventListener('contextmenu', this.onContext); addEventListener('blur', this.onBlur)
//   }
//   detach() {
//     removeEventListener('keydown', this.onKeyDown); removeEventListener('keyup', this.onKeyUp)
//     removeEventListener('mousedown', this.onMouseDown); removeEventListener('mouseup', this.onMouseUp)
//     removeEventListener('contextmenu', this.onContext); removeEventListener('blur', this.onBlur)
//   }
//   /** À appeler en fin de frame pour consommer les "press". */
//   endFrame() {
//     this.pressJump = this.pressAtk = this.pressDash = this.pressReset = this.pressConfirm = false
//     this.pressKunai = this.pressSpecial = this.pressTab = this.tabBack = false
//     this.pressDigit = 0
//   }
// }

import { ALT_KEYS, getSettings, type ActionId } from "./settings";

const DEADZONE = 0.3;

export class Input {
  private down = new Set<string>();
  pressJump = false;
  pressAtk = false;
  pressDash = false;
  pressReset = false;
  pressConfirm = false;
  pressKunai = false;
  pressTab = false;
  tabBack = false;
  pressDigit = 0;
  pressSpecial = false;

  // ---------- Manette (DualSense, Xbox, manettes gaming) ----------
  private padIndex: number | null = null;
  private padPrev = new Set<number>();

  private clearPadState() {
    for (const code of [
      "PadLeft",
      "PadRight",
      "PadDown",
      "PadJump",
      "PadParry",
    ]) {
      this.down.delete(code);
    }
    this.padPrev.clear();
  }

  private onGamepad = (e: GamepadEvent) => {
    if (this.padIndex === null && e.gamepad.connected) {
      this.padIndex = e.gamepad.index;
      this.padPrev.clear();
    }
  };

  private onGamepadGone = (e: GamepadEvent) => {
    if (this.padIndex === e.gamepad.index) {
      this.padIndex = null;
      this.clearPadState();
    }
  };

  private pickActiveGamepad(): Gamepad | null {
    const gps = navigator.getGamepads?.() ?? [];
    if (this.padIndex !== null) {
      const current = gps[this.padIndex];
      if (current && current.connected) return current;
      this.padIndex = null;
      this.clearPadState();
    }
    for (const g of gps) {
      if (g && g.connected) {
        this.padIndex = g.index;
        return g;
      }
    }
    return null;
  }

  private padHeld(a: ActionId): boolean {
    switch (a) {
      case "left":
        return this.down.has("PadLeft");
      case "right":
        return this.down.has("PadRight");
      case "down":
        return this.down.has("PadDown");
      case "jump":
        return this.down.has("PadJump");
      case "parry":
        return this.down.has("PadParry");
      default:
        return false;
    }
  }

  /** Appelé en DÉBUT de frame dans la boucle de jeu. */
  poll() {
    const p = this.pickActiveGamepad();
    if (!p) return;

    const btnDown = (i: number) => Boolean(p.buttons[i]?.pressed);
    const btnJustPressed = (i: number) => btnDown(i) && !this.padPrev.has(i);
    const setHeld = (code: string, active: boolean) => {
      if (active) this.down.add(code);
      else this.down.delete(code);
    };

    // Stick gauche (axes 0 et 1) + croix directionnelle (12=haut, 13=bas, 14=gauche, 15=droite)
    const rawX = p.axes[0] ?? 0;
    const rawY = p.axes[1] ?? 0;
    const ax = Math.abs(rawX) > DEADZONE ? rawX : 0;
    const ay = Math.abs(rawY) > DEADZONE ? rawY : 0;

    setHeld("PadRight", ax > 0 || btnDown(15));
    setHeld("PadLeft", ax < 0 || btnDown(14));
    setHeld("PadDown", ay > 0 || btnDown(13));

    // Maintien (A/Croix = 0, LB/L1 = 4)
    setHeld("PadJump", btnDown(0));
    setHeld("PadParry", btnDown(4));

    // Appuis ponctuels (mapping standard DualSense / Xbox / manettes gaming)
    if (btnJustPressed(0)) this.press("PadJump"); // A / Croix : saut + confirmer
    if (btnJustPressed(2)) this.press("PadAtk"); // X / Carré : attaque sabre
    if (btnJustPressed(1)) this.press("PadKunai"); // B / Rond : kunaï
    if (btnJustPressed(3)) this.press("PadSpecial"); // Y / Triangle : jutsu
    if (btnJustPressed(5)) this.press("PadDash"); // RB / R1 : dash
    if (btnJustPressed(9)) this.press("KeyR"); // Start / Options : recommencer

    this.padPrev.clear();
    for (let i = 0; i < p.buttons.length; i++) {
      if (btnDown(i)) this.padPrev.add(i);
    }
  }

  private held(a: ActionId) {
    return (
      this.down.has(getSettings().keys[a]) ||
      ALT_KEYS[a].some((c) => this.down.has(c)) ||
      this.padHeld(a)
    );
  }

  get l() {
    return this.held("left");
  }
  get r() {
    return this.held("right");
  }
  get j() {
    return this.held("jump");
  }
  get d() {
    return this.held("down");
  }
  get p() {
    return this.held("parry");
  }
  get dir() {
    return (this.r ? 1 : 0) - (this.l ? 1 : 0);
  }

  private press(code: string) {
    const k = getSettings().keys;
    const is = (a: ActionId) => k[a] === code || ALT_KEYS[a].includes(code);
    if (is("jump") || code === "PadJump") this.pressJump = true;
    if (is("attack") || code === "PadAtk") this.pressAtk = true;
    if (is("dash") || code === "PadDash") this.pressDash = true;
    if (is("kunai") || code === "PadKunai") this.pressKunai = true;
    if (is("special") || code === "PadSpecial") this.pressSpecial = true;
    if (code === "PadJump") this.pressConfirm = true;
    if (code === "Tab") this.pressTab = true;
    const dg = /^(?:Digit|Numpad)([1-5])$/.exec(code);
    if (dg) this.pressDigit = Number(dg[1]);
    if (code === "KeyR") this.pressReset = true;
    if (code === "Enter") this.pressConfirm = true;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code === "Space" || e.code === "Tab" || e.code.startsWith("Arrow")) {
      e.preventDefault();
    } else if (
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      (/^(Digit|Numpad)\d$/.test(e.code) ||
        e.code === "Quote" ||
        e.code === "Slash")
    ) {
      e.preventDefault();
    }
    if (e.code === "Tab") this.tabBack = e.shiftKey;
    if (!e.repeat) this.press(e.code);
    this.down.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.down.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent) => {
    if ((e.target as HTMLElement).tagName !== "CANVAS") return;
    e.preventDefault();
    const code = `Mouse${e.button}`;
    this.down.add(code);
    this.press(code);
  };

  private onMouseUp = (e: MouseEvent) => {
    this.down.delete(`Mouse${e.button}`);
  };

  private onContext = (e: Event) => {
    if ((e.target as HTMLElement).tagName === "CANVAS") e.preventDefault();
  };

  private onBlur = () => {
    this.down.clear();
    this.padPrev.clear();
  };

  attach() {
    addEventListener("keydown", this.onKeyDown);
    addEventListener("keyup", this.onKeyUp);
    addEventListener("mousedown", this.onMouseDown);
    addEventListener("mouseup", this.onMouseUp);
    addEventListener("contextmenu", this.onContext);
    addEventListener("blur", this.onBlur);
    addEventListener("gamepadconnected", this.onGamepad);
    addEventListener("gamepaddisconnected", this.onGamepadGone);
  }

  detach() {
    removeEventListener("keydown", this.onKeyDown);
    removeEventListener("keyup", this.onKeyUp);
    removeEventListener("mousedown", this.onMouseDown);
    removeEventListener("mouseup", this.onMouseUp);
    removeEventListener("contextmenu", this.onContext);
    removeEventListener("blur", this.onBlur);
    removeEventListener("gamepadconnected", this.onGamepad);
    removeEventListener("gamepaddisconnected", this.onGamepadGone);
    this.down.clear();
    this.padPrev.clear();
    this.padIndex = null;
  }

  /** À appeler en FIN de frame dans la boucle de jeu. */
  endFrame() {
    this.pressJump =
      this.pressAtk =
      this.pressDash =
      this.pressReset =
      this.pressConfirm =
        false;
    this.pressKunai = this.pressSpecial = this.pressTab = this.tabBack = false;
    this.pressDigit = 0;
  }
}