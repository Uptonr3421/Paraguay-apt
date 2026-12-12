// Real places are separate from the illustrative 3D storefronts.
const cafeImages='https://dobled.s3.ca-east-tor.io.cloud.ovh.net/places/ChIJ4wGVmDenXZQR5JgnilQK9p0/local_'
const places=[
  {x:6,z:-12,title:'Don Julio B',kind:'Apartment',street:'Santa Ana · Las Carmelitas',note:'The listing shows a furnished two-bedroom at US$1,000. Check whether the $65 fee is extra. The map pin differs from this estimated location.',source:'InfoCasas listing',url:'https://www.infocasas.com.py/alquilo-dpto-amoblado-de-2-dorm-edif-don-julio-b/193701645',photo:'https://cdn2.infocasas.com.uy/repo/img/5c2ec236fca79411e6c905dc30b1bcb017d7a436.jpeg',alt:'Exterior shown in the Don Julio B listing'},
  {x:6,z:-57,title:'Oveja Negra',kind:'Café · 57 m from home',street:'Santa Ana 1062',note:'Bocadium lists this bakery in its lowest price tier. Hours listed are 7 am to 9 pm Monday through Saturday, closed Sundays. Check lunch options before heading over.',source:'Bocadium photos',url:'https://bocadium.com/paraguay/asuncion/oveja-negra-santa-ana',photo:cafeImages+'c86f617a1ae9.jpg',alt:'Pastry case at Oveja Negra Santa Ana, via Bocadium'},
  {x:-69,z:-6,title:'Biggie Express',kind:'Groceries · 74 m from home',street:'Federación Rusa & Pastor Filártiga',note:'A convenience grocery for everyday basics. Confirm current hours and selection with the branch.',source:'Store directory',url:'https://biggie.com.py/sucursales'},
  {x:172,z:17,title:'Farmacenter',kind:'Pharmacy · 206 m from home',street:'Av. San Martín & Federación Rusa',note:'Farmacenter lists its Carmelitas location as a 24-hour branch. Check current opening hours before a late-night trip.',source:'Branch hours',url:'https://www.farmacenter.com.py/tiendas'}
]
const css=document.createElement('style')
css.textContent=`
#nearby {position:fixed;z-index:1;right:20px;top:48%;transform:translateY(-50%);max-width:230px;text-align:right}
#nearby button{font-size:13px;padding:10px 12px}
#nearby button span{color:#f6bb74;margin-left:8px}
#nearby button:hover span{color:inherit}
body:has(#info:not([hidden])) #nearby{display:none}
#placeDetail{background:#0b1729;color:#edf3ff;border:1px solid #ffffff28;border-radius:20px;max-width:min(380px,94vw);padding:20px;max-height:90dvh;line-height:1.5}
#placeDetail::backdrop{background:#030d1dad;backdrop-filter:blur(4px)}
#placeDetail h2{font:30px Georgia;margin:4px 0}
#placeDetail img{display:block;width:100%;height:min(26vh,205px);object-fit:cover;border-radius:12px;margin:14px 0}
#placeDetail button{float:right;padding:4px 10px;font-size:16px}
#placeDetail a{font-size:12px;padding:9px;margin-right:5px}
@media(max-width:850px){#nearby{right:9px}#nearby button{font-size:11px;padding:8px}}
@media(max-height:530px){#nearby{top:auto;bottom:28%;transform:none}}
`
document.head.append(css)
const card=document.createElement('div'),detail=document.createElement('dialog')
card.id='nearby';detail.id='placeDetail';detail.setAttribute('aria-labelledby','placeTitle')
card.innerHTML='<button aria-haspopup="dialog"></button>'
document.body.append(card,detail)
let current
card.onclick=()=>{
 const p=current
 if(!p)return
 const query=encodeURIComponent(p.title+' '+p.street+' Asunción Paraguay')
 detail.innerHTML=`<button aria-label="Close place details">×</button><b>${p.kind.toUpperCase()}</b><h2 id="placeTitle">${p.title}</h2>${p.street}${p.photo?'<img alt="'+p.alt+'" src="'+p.photo+'">':''}<p>${p.note}</p><a href="${p.url}" target="_blank" rel="noopener noreferrer">${p.source} ↗</a><a href="https://www.google.com/maps/search/?api=1&query=${query}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>`
 detail.querySelector('button').onclick=()=>detail.close()
 const img=detail.querySelector('img')
 if(img)img.onerror=()=>img.remove()
 detail.showModal()
}
detail.onkeydown=e=>e.stopPropagation()
export function shops(X,Z){
 const next=places.find(p=>(X-p.x)**2+(Z-p.z)**2<(p.kind==='Apartment'?530:225))
 if(current===next)return
 current=next
 card.hidden=!next
 if(next)card.firstChild.innerHTML=next.title+'<span>Details ↗</span>'
}
card.hidden=true
