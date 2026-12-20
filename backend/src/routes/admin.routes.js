import express,{Router} from 'express';
import {requireSession,requireAdmin} from '../auth/sessions.js';
import {protectMutation} from '../auth/security.js';
import {HttpError} from '../middleware/errors.js';
import {createAdminMenuService} from '../services/admin-menu.service.js';
import {createImageUpload,IMAGE_LIMIT} from '../services/image-upload.service.js';
export function createAdminRouter({config,connect,guard=requireSession(config),service=createAdminMenuService(),upload=createImageUpload({token:config.blobToken})}){
 const router=Router();
 router.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
 router.use(async(req,res,next)=>{await connect(config);next();});
 router.use(guard,requireAdmin);
 router.get('/menu',async(req,res)=>res.json({items:await service.list()}));
 router.post('/menu',protectMutation(config),async(req,res)=>res.status(201).json({item:await service.create(req.body)}));
 router.patch('/menu/:id',protectMutation(config),async(req,res)=>res.json({item:await service.edit(req.params.id,req.body)}));
 router.delete('/menu/:id',protectMutation(config),async(req,res)=>{await service.remove(req.params.id);res.sendStatus(204);});
 router.post('/uploads',protectMutation(config),(req,res,next)=>{
  if(!req.is('application/octet-stream'))return next(new HttpError(415,'INVALID_IMAGE','Send image bytes as application/octet-stream.'));
  next();
 },express.raw({type:'application/octet-stream',limit:IMAGE_LIMIT,inflate:false}),async(req,res)=>res.status(201).json(await upload(req.body)));
 return router;
}
