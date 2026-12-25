// Rendering and solid-body enumeration must agree, including restored scenes.
export const visibleVehicle=car=>!!car&&car.visible!==false&&car.alpha!==0;
