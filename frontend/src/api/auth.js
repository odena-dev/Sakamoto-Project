let csrf;
const reads=new Map();let identityVersion=0;let recentMe;
export function invalidateIdentity(){identityVersion++;recentMe=undefined;}
export function authRequest(path,options={}){
 const method=options.method??'GET';
 if(method!=='GET'){identityVersion++;recentMe=undefined;return perform(path,options);}
 const key=JSON.stringify([identityVersion,path,options.extraHeaders??{}]);
 if(path==='/me'&&recentMe&&recentMe.version===identityVersion&&Date.now()-recentMe.at<750)return Promise.resolve(recentMe.data);
 if(reads.has(key))return reads.get(key);
 const version=identityVersion;const pending=perform(path,options).then(data=>{if(path==='/me'&&version===identityVersion)recentMe={version,at:Date.now(),data};return data;}).finally(()=>reads.delete(key));
 reads.set(key,pending);return pending;
}
async function boundedFetch(url,options){try{return await fetch(url,{...options,signal:AbortSignal.timeout(30000)});}catch(error){if(error.name==='TimeoutError'||error.name==='AbortError')throw new Error('Request timed out. Check Orders before retrying a payment.',{cause:error});throw new Error('Network unavailable. Your saved data is retained; retry when connected.',{cause:error});}}

async function perform(path, { method = 'GET', body, retry = true, extraHeaders = {} } = {}) {
  const headers = { ...extraHeaders };
  if (method !== 'GET') {
    csrf ??= boundedFetch('/api/auth/csrf', { credentials: 'same-origin' }).then(async response => {
      if (!response.ok) throw new Error('Could not secure the request. Please retry.');
      return (await response.json()).csrfToken;
    }).catch(error => { csrf = undefined; throw error; });
    headers['X-CSRF-Token'] = await csrf;
    headers['Content-Type'] = 'application/json';
  }
  const response = await boundedFetch(`/api${path}`, { method, headers, credentials: 'same-origin', ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = response.status === 204 ? {} : await response.json();
  if (data.error?.code === 'CSRF_FAILED' && retry) {
    csrf = undefined;
    return authRequest(path, { method, body, retry: false, extraHeaders });
  }
  if (!response.ok) {
    const error = new Error(data.error?.message || 'Request failed. Please retry.');
    error.status = response.status;
    error.code = data.error?.code;
    throw error;
  }
  return data;
}
