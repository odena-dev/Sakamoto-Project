import {sendBrevo,recipientAllowed} from './brevo.js';
import Notification from '../models/Notification.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
// Explicit worker invocation only. Never unawaited work after an HTTP response.
export async function deliverNotification(id,config,send=fetch,expectedState){
 if(!config.brevoKey||!config.brevoSender||!(config.emailEnabled??process.env.EMAIL_DELIVERY_ENABLED==='true'))return {state:'disabled'};
 if(expectedState!==undefined&&expectedState!=='pending'&&expectedState!=='failed')return {state:'not_claimed'};
 const state = expectedState ?? { $in: ['pending', 'failed'] };
 const notification=await Notification.findOneAndUpdate({_id:id,state},{$set:{state:'sending',claimedAt:new Date()},$inc:{attempts:1}},{returnDocument:'after'});
 if(!notification)return {state:'not_claimed'};
 try{const order=await Order.findById(notification.order);if(!order||order.paymentStatus!=='paid')throw new Error('Invalid order');
  let email = order.delivery.email;
  if (config.emailAudience === 'customers') {
   // Checkout contact details are editable. Send private order details to the verified owner.
   const owner = await User.findById(order.user, 'email emailVerifiedAt');
   email = owner?.emailVerifiedAt ? owner.email : undefined;
  }
  if(!recipientAllowed(email,config)){await Notification.updateOne({_id:id},{$set:{state:'failed'}});return {state:'recipient_not_allowed'};}
  const result=await sendBrevo(config,{email,subject:`Sakamoto ${notification.event} — ${order.reference}`,text:`Sakamoto Japanese Kitchen
${notification.event}
${order.reference}
${order.items.map(i=>`${i.quantity} x ${i.name}: NGN ${(i.quantity*i.unitPriceKobo/100).toFixed(2)}`).join('\n')}
Delivery: NGN ${(order.deliveryFeeKobo/100).toFixed(2)}
Total: NGN ${(order.totalKobo/100).toFixed(2)}
Status: ${order.fulfilmentStatus}`},send);
  const state=result.status==='sent'?'sent':result.status==='failed'?'failed':'uncertain';
  await Notification.updateOne({_id:id},{$set:{state,...(state==='sent'?{sentAt:new Date(),providerMessageId:result.messageId}:{})}});return {state};
 }catch{await Notification.updateOne({_id:id},{$set:{state:'uncertain'}});return {state:'uncertain'};}
}

export async function deliverPendingOrderEvents(orderId,config){
 if(!config.emailEnabled)return;
 try{const events=await Notification.find({order:orderId,state:'pending'});for(const event of events)await deliverNotification(event._id,config);}catch{/* Durable pending events remain for the explicit worker; commerce stays committed. */}
}
