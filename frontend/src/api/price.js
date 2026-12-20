export function nairaToKobo(value){
 if(!/^\d+(?:\.\d{1,2})?$/.test(value))throw new Error('Enter a nonnegative price with at most two decimal places.');
 const [whole,fraction='']=value.split('.');const kobo=BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
 if(kobo>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('Price is too large.');return Number(kobo);
}
