import { Router } from 'express';
import Cart from '../models/Cart.js';
import { requireSession } from '../auth/sessions.js';
import { protectMutation } from '../auth/security.js';
import { HttpError } from '../middleware/errors.js';
import { createCartService } from '../services/cart.service.js';

export function createCartRouter({config,connect,service=createCartService(),guard=requireSession(config),indexCheck}) {
  const router=Router(); let checked;
  router.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
  router.use(async(req,res,next)=>{await connect(config);next();});
  router.use(guard);
  router.use(async(req,res,next)=>{
    if (req.get('X-Cart-Account') !== String(req.user._id)) throw new HttpError(409,'ACCOUNT_CHANGED','Your signed-in account changed. Reload the cart.');
    if (indexCheck) await indexCheck();
    else {
      checked ??= Cart.collection.listIndexes().toArray().then(indexes=>{
        if (!indexes.some(index=>index.unique&&!index.partialFilterExpression&&index.key.user===1&&Object.keys(index.key).length===1)) throw new Error('Missing cart index');
      }).catch(()=>{checked=undefined;throw new HttpError(503,'CART_NOT_READY','Cart indexes require maintenance setup.');});
      await checked;
    }
    next();
  });
  router.get('/',async(req,res)=>res.json(await service.get(req.user._id)));
  router.put('/',protectMutation(config),async(req,res)=>res.json(await service.put(req.user._id,req.body)));
  router.post('/merge',protectMutation(config),async(req,res)=>res.json(await service.merge(req.user._id,req.body)));
  return router;
}
