const escaped=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function recipientAllowed(email, config) {
 if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
 return config.emailAudience === 'customers' ||
  (config.emailRecipients ?? '').split(',').some(value => value.trim().toLowerCase() === email.toLowerCase());
}
export async function sendBrevo(config,{email,subject,text,html},send=fetch){
 if(!(config.emailEnabled??process.env.EMAIL_DELIVERY_ENABLED==='true')||!config.brevoKey||!config.brevoSender)return {status:'disabled'};
 if(!recipientAllowed(email,config))return {status:'recipient_not_allowed'};
 try{const response=await send('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':config.brevoKey,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'Sakamoto',email:config.brevoSender},to:[{email}],subject,textContent:text,htmlContent:html??`<div style="font-family:Arial;background:#FAF7F2;padding:24px;color:#121212"><h1 style="color:#C8102E">SAKAMOTO</h1><pre style="white-space:pre-wrap;font-family:Arial">${escaped(text)}</pre></div>`}),signal:AbortSignal.timeout(8000)});
 if([400,401,403,404,413,422,429].includes(response.status)){
  if(config.emailAudience==='customers')console.warn('Brevo rejected transactional email', { httpStatus: response.status });
  return {status:'failed'};
 }
 if(!response.ok)return {status:'uncertain'};const data=await response.json();return data.messageId?{status:'sent',messageId:data.messageId}:{status:'uncertain'};
 }catch{return {status:'uncertain'};}
}
export function verificationDelivery(config,send=fetch){return async({email,link})=>{
 if(!config.verificationEmailEnabled)return {status:'disabled'};
 return sendBrevo(config,{email,subject:'Verify your Sakamoto email',text:`Welcome to Sakamoto.\nVerify your email using this one-use link (expires in one hour):\n${link}\nIf you did not request this, ignore this email.`,html:`<div style="font-family:Arial;background:#FAF7F2;padding:24px;color:#121212"><h1 style="color:#C8102E">SAKAMOTO</h1><p>Welcome. Verify your email before checkout.</p><p><a href="${escaped(link)}" style="background:#C8102E;color:white;padding:12px">Verify email</a></p><p>Link expires in one hour and works once. Ignore this message if you did not request it.</p></div>`},send);
};}
