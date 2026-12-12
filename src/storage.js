// Embedded browsers may deny all storage. Keep the current session playable.
const temporary = new Map()
export function read(key) {
 if(temporary.has(key))return temporary.get(key)
 try{return localStorage.getItem(key)}catch{return null}
}
export function write(key,value) {
 try{localStorage.setItem(key,value);temporary.delete(key)}
 catch{temporary.set(key,String(value))}
}
