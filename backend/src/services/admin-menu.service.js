import MenuItem from '../models/MenuItem.js';
import { publicMenuItem } from './menu.service.js';
import { HttpError } from '../middleware/errors.js';
const fields = ['name','category','description','priceKobo','imageUrl','available','featured','japaneseName','ingredients','prepTime','spicy'];
const invalid = () => new HttpError(400,'VALIDATION_ERROR','Provide valid menu fields, an HTTPS image URL and an integer kobo price.');
export function validateMenuInput(body, create = false) {
  if (!body || Array.isArray(body) || !Object.keys(body).length || Object.keys(body).some(key=>![...fields,...(create?['id']:[])].includes(key))) throw invalid();
  const result={};
  if(create){if(typeof body.id!=='string'||body.id.length>100||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.id))throw invalid();result._id=body.id;}
  for(const key of fields){
    const value=body[key];if(value===undefined)continue;
    if(['available','featured','spicy'].includes(key)){if(typeof value!=='boolean')throw invalid();}
    else if(key==='priceKobo'){if(!Number.isSafeInteger(value)||value<0)throw invalid();}
    else if(key==='ingredients'){if(!Array.isArray(value)||value.length>50||value.some(v=>typeof v!=='string'||v.length>200))throw invalid();}
    else if(typeof value!=='string'||value.length>(key==='description'?3000:1000)||!value.trim())throw invalid();
    if(key==='imageUrl'){try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password)throw invalid();}catch{throw invalid();}}
    result[key]=typeof value==='string'?value.trim():value;
  }
  if(create&&['name','category','description','priceKobo','imageUrl'].some(key=>result[key]===undefined))throw invalid();
  return result;
}
const dto=item=>({...publicMenuItem(item),removedAt:item.removedAt});
export function createAdminMenuService(Model=MenuItem){
 return {
  async list(){return (await Model.find({}).sort({displayOrder:1,_id:1}).lean()).map(dto);},
  async create(body){return dto((await Model.create({...validateMenuInput(body,true),displayOrder:Date.now()})).toObject());},
  async edit(id,body){const update=validateMenuInput(body);const item=await Model.findOneAndUpdate({_id:id,removedAt:null},{$set:update},{returnDocument:'after',runValidators:true}).lean();if(!item)throw new HttpError(404,'NOT_FOUND','Dish not found.');return dto(item);},
  async remove(id){const item=await Model.findOneAndUpdate({_id:id,removedAt:null},{$set:{removedAt:new Date(),available:false}},{returnDocument:'after'}).lean();if(!item && !await Model.findOne({_id:id}).lean())throw new HttpError(404,'NOT_FOUND','Dish not found.');},
 };
}
