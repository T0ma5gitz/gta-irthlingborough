const key='ward-irth-camera-v1';
export const cameras={foot:'close',vehicle:'far'};
try{
 const stored=JSON.parse(localStorage.getItem(key));
 for(const k of Object.keys(cameras))if(['close','far'].includes(stored?.[k]))cameras[k]=stored[k];
}catch{}
export function setCamera(k,value){
 if(!Object.hasOwn(cameras,k)||!['close','far'].includes(value))return;
 cameras[k]=value;
 try{localStorage.setItem(key,JSON.stringify(cameras));}catch{}
}
