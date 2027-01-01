
export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({error:'method'});
  const {amount:raw,name,email,document}=req.body||{};
  const amount=Math.round(Number(raw)*100)/100;
  if(!(amount>=1&&amount<=100000)||!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email||'')||!document)
    return res.status(400).json({error:'Datos incompletos: monto, nombre, correo y RFC/CURP son obligatorios.'});
  const {OPEERA_PUBLIC_KEY,OPEERA_PRIVATE_KEY,SITE_URL}=process.env;
  if(!OPEERA_PUBLIC_KEY||!OPEERA_PRIVATE_KEY||!SITE_URL)
    return res.status(500).json({error:'Configuración de Opeera pendiente en Vercel (Environment Variables).'});
  const orderId='DON-'+Date.now()+'-'+Math.random().toString(16).slice(2,10);
  const r=await fetch('https://api.opeera.com.br/',{method:'POST',
    headers:{'Content-Type':'application/json','Idempotency-Key':orderId,
      Authorization:'Basic '+Buffer.from(OPEERA_PUBLIC_KEY+':'+OPEERA_PRIVATE_KEY).toString('base64')},
    body:JSON.stringify({amount,payment_method:'spei',currency:'MXN',
      customer:{name,email,document:String(document).toUpperCase()},
      postbackUrl:SITE_URL.replace(/\/$/,'')+'/api/webhook-opeera',
      metadata:{source_url:SITE_URL.replace(/\/$/,'')+'/',order_id:orderId,campaign:'vaquinha-caminhoneiro-mx'}})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok||!data?.data?.spei?.clabe)
    return res.status(502).json({error:data.message||data.msg||data.error||'No se pudo crear la donación.'});
  const d=data.data;
  return res.status(200).json({order_id:orderId,amount,currency:'MXN',clabe:d.spei.clabe,
    bank:d.spei.bank||null,beneficiary:d.spei.beneficiary||null,expires_at:d.spei.expires_at||null});
}
