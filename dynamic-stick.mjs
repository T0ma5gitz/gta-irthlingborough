import { FloatingStick } from './controls.mjs?v=93';

// Native touches and mouse/pen pointers share the same owner and indicator.
export class DynamicStick extends FloatingStick {
  constructor(zone, indicator, knob) {
    super();
    this.zone = zone;
    this.indicator = indicator;
    this.knob = knob;
    this.reset();
  }

  begin(id, x, y, driving) {
    if (!super.begin(id, x, y, driving)) return false;
    this.layout();
    this.indicator.hidden = false;
    return true;
  }

  accepts(x, y) {
    const bounds = this.zone.getBoundingClientRect();
    return x >= bounds.left && x < bounds.right && y >= bounds.top && y < bounds.bottom;
  }

  layout() {
    if (this.pointerId === null) return;
    const bounds = this.zone.getBoundingClientRect();
    this.indicator.style.left = `${this.x - bounds.left}px`;
    this.indicator.style.top = `${this.y - bounds.top}px`;
  }

  move(id, x, y, driving) {
    if (!super.move(id, x, y, driving)) return false;
    this.knob.style.transform = `translate(${this.knobX}px, ${this.knobY}px)`;
    return true;
  }

  reset() {
    super.reset();
    if (!this.indicator) return;
    this.indicator.hidden = true;
    this.indicator.style.left = '';
    this.indicator.style.top = '';
    this.knob.style.transform = '';
  }
}
