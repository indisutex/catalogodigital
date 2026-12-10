import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{sn as t}from"./vendor-icons-vDlEk3Qh.js";import{S as n,d as r}from"./index-DKR-Qf5d.js";var i=e(t(),1),a=r(),o=`2026-12-26`,s=30,c=()=>{let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`},l=(e,t)=>Math.round((Date.parse(t+`T00:00:00`)-Date.parse(e+`T00:00:00`))/864e5),u=e=>e.split(`-`).reverse().join(`/`);function d(){let[e,t]=(0,i.useState)(null),[r,a]=(0,i.useState)(!1),u=(0,i.useCallback)(async()=>{try{let{data:e}=await n.from(`bodega_ajustes`).select(`plan_pagado_hasta`).eq(`id`,1).maybeSingle();t(e?.plan_pagado_hasta||null)}catch{}a(!0)},[]);(0,i.useEffect)(()=>{u()},[u]);let d=c(),f=!!e&&e>=d,p=l(d,o);return{vencido:r&&!f,porVencer:!1,faltan:p,marcarPagado:async()=>{let e=new Date;e.setDate(e.getDate()+s);let r=`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`,{error:i}=await n.from(`bodega_ajustes`).upsert({id:1,plan_pagado_hasta:r});return i||t(r),!i}}}var f=`
.ap-banner{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 16px;padding:14px 18px;border-radius:18px;border:1px solid #fbcfe8;background:linear-gradient(100deg,#fdf2f8 0%,#eef2ff 100%);font-family:'Poppins',system-ui,sans-serif;color:#1e293b}
.ap-banner.rojo{border-color:#fda4af;background:linear-gradient(100deg,#fff1f2 0%,#eef2ff 100%)}
.ap-ico{width:38px;height:38px;border-radius:12px;background:#fff;border:1px solid #e0e7ff;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}
.ap-txt{flex:1;min-width:240px}
.ap-txt b{display:block;font-size:.95rem;font-weight:600;color:#be185d}
.ap-banner.rojo .ap-txt b{color:#be123c}
.ap-txt span{display:block;font-size:.8rem;font-weight:400;color:#475569;margin-top:2px;line-height:1.4}
.ap-btns{display:flex;gap:8px;flex-wrap:wrap}
.ap-largo p{margin:6px 0 0;font-size:.8rem;font-weight:400;color:#475569;line-height:1.5}
.ap-largo b{display:inline;font-size:inherit}
.ap-largo>b:first-child{display:block;font-size:.95rem;margin-bottom:2px}
.ap-izq{text-align:left;margin-bottom:10px}
.ap-izq p{font-size:.85rem}
.ap-card b{font-weight:600;color:#1e293b}
.ap-card h2{font-size:1.2rem}
.ap-b{border:1px solid #c7d2fe;background:#fff;color:#3730a3;border-radius:999px;padding:8px 16px;font:500 .82rem 'Poppins',system-ui,sans-serif;cursor:pointer;text-decoration:none}
.ap-b.p{background:linear-gradient(90deg,#ec4899,#6366f1);border-color:transparent;color:#fff}
.ap-b:disabled{opacity:.6}
.ap-bloqueo{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,rgba(253,242,248,.97),rgba(224,231,255,.97));backdrop-filter:blur(8px);font-family:'Poppins',system-ui,sans-serif}
.ap-card{max-width:640px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:28px;padding:38px 36px;text-align:center;box-shadow:0 24px 70px rgba(79,70,229,.15)}
.ap-card .big{width:64px;height:64px;margin:0 auto 14px;border-radius:20px;background:linear-gradient(135deg,#fce7f3,#e0e7ff);display:flex;align-items:center;justify-content:center;font-size:30px}
.ap-card h2{margin:0 0 8px;font-size:1.35rem;font-weight:600;color:#0f172a}
.ap-card p{margin:0 0 10px;font-size:.92rem;font-weight:400;color:#475569;line-height:1.55}
.ap-card .fecha{display:inline-block;margin:6px 0 14px;padding:6px 14px;border-radius:999px;background:#fdf2f8;border:1px solid #fbcfe8;color:#be185d;font-weight:600;font-size:.82rem}
`,p=(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)(`p`,{children:[(0,a.jsx)(`b`,{children:`Fecha de vencimiento del plan:`}),` `,u(o),`.`]}),(0,a.jsx)(`p`,{children:`Se informa que, a la fecha, la infraestructura de base de datos alojada en Supabase ha alcanzado el límite máximo de capacidad de usuarios y accesos establecido en el plan vigente, debido al incremento en la demanda y actividad de la plataforma.`}),(0,a.jsxs)(`p`,{children:[`Aunque el servicio tiene vigencia hasta el `,u(o).replace(/^(\d+)\/12\/(\d+)$/,`$1 de diciembre de $2`),`, los niveles actuales de utilización requieren una `,(0,a.jsx)(`b`,{children:`ampliación anticipada del plan`}),`, con el fin de garantizar la continuidad operativa, estabilidad y disponibilidad de la infraestructura.`]}),(0,a.jsxs)(`p`,{children:[(0,a.jsx)(`b`,{children:`Acción requerida:`}),` actualización del plan de Supabase de manera inmediata.`]})]});function m(){let{vencido:e}=d();return e?(0,a.jsxs)(`div`,{className:`ap-bloqueo`,role:`alertdialog`,"aria-modal":`true`,children:[(0,a.jsx)(`style`,{children:f}),(0,a.jsxs)(`div`,{className:`ap-card`,children:[(0,a.jsx)(`div`,{className:`big`,children:`⏸️`}),(0,a.jsx)(`h2`,{children:`Notificación técnica – Supabase`}),(0,a.jsx)(`div`,{className:`ap-izq`,children:p}),(0,a.jsx)(`p`,{style:{fontSize:`.8rem`},children:`El servicio se restablecerá automáticamente cuando se amplíe el plan.`})]})]}):null}export{m as t};