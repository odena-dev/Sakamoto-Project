import {AsyncLocalStorage} from 'node:async_hooks';
const context=new AsyncLocalStorage();
export async function timed(name,work){const start=performance.now();try{return await work();}finally{const state=context.getStore();if(state)state[name]=(state[name]??0)+performance.now()-start;}}
export function requestTimings(enabled){return(req,res,next)=>{
 if(!enabled)return next();const start=performance.now();const state={};
 res.on('finish',()=>console.log(JSON.stringify({type:'request_timing',method:req.method,route:(req.baseUrl??'')+(req.route?.path??'unmatched'),status:res.statusCode,ms:Math.round(performance.now()-start),stages:Object.fromEntries(Object.entries(state).map(([k,v])=>[k,Math.round(v)]))})));
 context.run(state,next);
};}

export function countDatabaseQuery(){const state=context.getStore();if(state)state.db_queries=(state.db_queries??0)+1;}
