import sharp from 'sharp';
import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { HttpError } from '../middleware/errors.js';
export const IMAGE_LIMIT=3*1024*1024;
export async function normalizeImage(buffer){
 if(!Buffer.isBuffer(buffer)||!buffer.length||buffer.length>IMAGE_LIMIT)throw new HttpError(413,'IMAGE_TOO_LARGE','Choose an image up to 3 MiB.');
 try{
  const image=sharp(buffer,{limitInputPixels:16000000,failOn:'warning'});
  const meta=await image.metadata();
  if(!['jpeg','png','webp'].includes(meta.format)|| (meta.pages??1)!==1)throw new Error('Unsupported');
  // Decode/re-encode to reject corrupt files and strip metadata/trailing payloads.
  return await image.rotate().webp({quality:85}).toBuffer();
 }catch{throw new HttpError(400,'INVALID_IMAGE','Choose a valid, non-animated JPEG, PNG or WebP image (up to 16 megapixels).');}
}
export function createImageUpload({token,upload=put}={}){
 return async buffer=>{
  const image=await normalizeImage(buffer);
  if(!token)throw new HttpError(503,'UPLOAD_NOT_CONFIGURED','Food image storage is not configured.');
  try{const blob=await upload(`food/${randomUUID()}.webp`,image,{access:'public',contentType:'image/webp',token,addRandomSuffix:true});return {url:blob.url};}
  catch{throw new HttpError(503,'UPLOAD_UNAVAILABLE','Image storage is unavailable. Retry later.');}
 };
}
