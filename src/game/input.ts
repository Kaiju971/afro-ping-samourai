// import { ALT_KEYS, getSettings, type ActionId } from './settings'

// // Clavier + souris. Les touches sont celles des réglages (modifiables) + des touches de secours (flèches...).
// export class Input {
//   private down = new Set<string>()
//   pressJump = false; pressAtk = false; pressDash = false; pressReset = false; pressConfirm = false
//   pressKunai = false; pressSpecial = false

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
//     if (code === 'KeyR') this.pressReset = true
//     if (code === 'Enter') this.pressConfirm = true
//   }

//   private onKeyDown = (e: KeyboardEvent) => {
//     if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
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
//     this.pressKunai = this.pressSpecial = false
//   }
// }


import { ALT_KEYS, getSettings, type ActionId } from "./settings";

// Clavier + souris. Les touches sont celles des réglages (modifiables) + des touches de secours (flèches...).
export class Input {
  private down = new Set<string>();
  pressJump = false;
  pressAtk = false;
  pressDash = false;
  pressReset = false;
  pressConfirm = false;
  pressKunai = false;
  pressSpecial = false;

  private held(a: ActionId) {
    return (
      this.down.has(getSettings().keys[a]) ||
      ALT_KEYS[a].some((c) => this.down.has(c))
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
    if (is("jump")) this.pressJump = true;
    if (is("attack")) this.pressAtk = true;
    if (is("dash")) this.pressDash = true;
    if (is("kunai")) this.pressKunai = true;
    if (is("special")) this.pressSpecial = true;
    if (code === "KeyR") this.pressReset = true;
    if (code === "Enter") this.pressConfirm = true;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
    if (!e.repeat) this.press(e.code);
    this.down.add(e.code);
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.down.delete(e.code);
  };
  private onMouseDown = (e: MouseEvent) => {
    if ((e.target as HTMLElement).tagName !== "CANVAS") return; // les clics sur les boutons / écrans ne comptent pas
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
  };

  attach() {
    addEventListener("keydown", this.onKeyDown);
    addEventListener("keyup", this.onKeyUp);
    addEventListener("mousedown", this.onMouseDown);
    addEventListener("mouseup", this.onMouseUp);
    addEventListener("contextmenu", this.onContext);
    addEventListener("blur", this.onBlur);
  }
  detach() {
    removeEventListener("keydown", this.onKeyDown);
    removeEventListener("keyup", this.onKeyUp);
    removeEventListener("mousedown", this.onMouseDown);
    removeEventListener("mouseup", this.onMouseUp);
    removeEventListener("contextmenu", this.onContext);
    removeEventListener("blur", this.onBlur);
  }
  /** À appeler en fin de frame pour consommer les "press". */
  endFrame() {
    this.pressJump =
      this.pressAtk =
      this.pressDash =
      this.pressReset =
      this.pressConfirm =
        false;
    this.pressKunai = this.pressSpecial = false;
  }
}
