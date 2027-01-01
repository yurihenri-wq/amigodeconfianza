
export default async function handler(req,res){
  const meta=Number(process.env.META_MXN||103880);
  let raised=Number(process.env.RECAUDADO_BASE_MXN||25970), donors=0;
  const {KV_REST_API_URL,KV_REST_API_TOKEN}=process.env;
  if(KV_REST_API_URL&&KV_REST_API_TOKEN){
    const h={Authorization:'Bearer '+KV_REST_API_TOKEN};
    const get=async k=>{const r=await fetch(`${KV_REST_API_URL}/get/${k}`,{headers:h}).then(x=>x.json()).catch(()=>({}));return Number(r.result||0)};
    raised+=await get('recaudado_mxn'); donors=await get('donantes');
  }
  res.status(200).json({meta_mxn:meta,recaudado_mxn:raised,donantes:donors,
    percentual:meta>0?Math.min(100,Math.round(raised/meta*100)):0});
}
