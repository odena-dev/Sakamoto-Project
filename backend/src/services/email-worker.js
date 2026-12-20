import User from '../models/User.js';
import Notification from '../models/Notification.js';
import {recipientAllowed,verificationDelivery} from './brevo.js';
import {createAuthService} from '../auth/service.js';
import {deliverNotification} from './notifications.js';
export function verificationQueue(config,users=User){return async user=>{
 if(!config.emailEnabled||!config.verificationEmailEnabled)return {status:'disabled'};
 if(!recipientAllowed(user.email,config))return {status:'recipient_not_allowed'};
 await users.updateOne({_id:user._id,verificationMailState:{$nin:['pending','sending']}},{$set:{verificationMailState:'pending'}});
 return {status:'queued'};
};}
export async function drainEmailQueue(config,{retryFailed=false}={}){
 if(!config.emailEnabled)return;
 const auth=createAuthService({origin:config.appOrigins[0],deliverVerification:verificationDelivery(config)});
 const states=retryFailed?['pending','failed']:['pending'];
 const attempted=[];
 for(let i=0;config.verificationEmailEnabled&&i<3;i++){
  const user=await User.findOneAndUpdate({emailVerifiedAt:null,verificationMailState:{$in:states},_id:{$nin:attempted}},{$set:{verificationMailState:'sending'}},{returnDocument:'after'});
  if(!user)break;
  attempted.push(user._id);
  let status='uncertain';try{status=(await auth.verification(user)).status;}catch{/* Do not blindly retry an unknown send. */}
  await User.updateOne({_id:user._id,verificationMailState:'sending'},{$set:{verificationMailState:['sent','failed'].includes(status)?status:'uncertain'}});
 }
 const events=await Notification.find({state:{$in:states}}).sort({createdAt:1}).limit(5);
 for(const event of events)await deliverNotification(event._id,config,undefined,event.state);
}
// Local persistent process only. Importing app.js on Vercel never starts a timer.
export function startLocalEmailWorker(config,connect){
 let stopped=false,timer;
 async function tick(){try{await connect(config);await drainEmailQueue(config);}catch{/* Durable jobs remain queued. */}finally{if(!stopped)timer=setTimeout(tick,5000);}}
 if(config.nodeEnv==='development'&&config.emailEnabled)void tick();
 return ()=>{stopped=true;clearTimeout(timer);};
}
