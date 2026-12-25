// Every moving vehicle stores world units per second.
export const MPH_PER_UNIT=.24;
export const speedMPH=speed=>Math.abs(Number.isFinite(speed)?speed:0)*MPH_PER_UNIT;
