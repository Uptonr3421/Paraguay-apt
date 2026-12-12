// Locally synthesized ambience. No microphone, remote recordings or autoplay.
const toggle = document.createElement('button')
toggle.id = 'city-sound'
toggle.title = 'Simulated stereo street ambience · headphones recommended'
const style = document.createElement('style')
style.textContent = `
#city-sound { position:fixed; right:20px; bottom:28px; z-index:2; font-size:13px }
#city-sound[aria-pressed=true] { color:#082335; background:#a7e5dc }
@media(max-width:910px){#city-sound {right:12px;bottom:117px;font-size:12px;padding:10px}}
@media(max-height:500px){#city-sound {right:10px;bottom:7px;padding:6px}}
`
document.head.append(style)
document.body.append(toggle)
let ctx, active=false, master, white, engines=[], cafe, avenue, prevStep=-1, nextChime=0, lastPaint=-1
const {sin,cos,hypot,random}=Math
function paint(){
  toggle.setAttribute('aria-pressed',String(active))
  toggle.textContent=active?'◖))  Sound on':'◖×  Sound off'
}
paint()
function gain(dest,v){
  const n=ctx.createGain();n.gain.value=v;n.connect(dest);return n
}
function field(){
  const p=ctx.createStereoPanner()
  p.connect(master)
  const g=gain(p,0)
  return {input:g,place(dx,dz,yaw,vol){
    const pan=(dx*cos(yaw)-dz*sin(yaw))/Math.max(2,hypot(dx,dz))
    p.pan.setTargetAtTime(Math.min(.94,Math.max(-.94,pan)),ctx.currentTime,.065)
    g.gain.setTargetAtTime(vol,ctx.currentTime,.09)
  }}
}
function noise(dest,freq,q,level){
  const s=ctx.createBufferSource()
  s.buffer=white;s.loop=true
  const f=ctx.createBiquadFilter()
  f.type='bandpass';f.frequency.value=freq;f.Q.value=q
  s.connect(f);f.connect(gain(dest,level));s.start(0,random()*white.duration)
  return f
}
function tone(dest,hz,v,wave='sine'){
  const osc=ctx.createOscillator()
  osc.type=wave;osc.frequency.value=hz;osc.connect(gain(dest,v));osc.start()
  return osc
}
function initialize(){
  ctx=new AudioContext()
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-17;limiter.ratio.value=4
  limiter.connect(ctx.destination);master=gain(limiter,0)
  white=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
  const data=white.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=random()*2-1
  // Wide, low city wash with slowly changing distant tire noise.
  for(const side of [-1,1]){
    const p=ctx.createStereoPanner();p.pan.value=side*.7;p.connect(master)
    const wash=gain(p,.72)
    tone(wash.gain,.07+random()*.09,.25)
    noise(wash,145,.68,.48);noise(wash,580,.9,.09);noise(wash,2820,.6,.015)
    const insects=gain(p,.023)
    tone(insects.gain,2.7+random()*1.2,.018)
    noise(insects,4140+side*320,39,.86)
  }
  avenue=field()
  noise(avenue.input,264,.61,.58);noise(avenue.input,1380,.84,.12)
  cafe=field()
  // Filtered syllabic murmur rather than intelligible recorded conversations.
  for(let i=0;i<6;i++){
    const b=gain(cafe.input,.35)
    tone(b.gain,.27+random()*.49,.31)
    tone(b.gain,2.6+random()*2,.14)
    noise(b,310+random()*360,3,.46)
    noise(b,970+random()*960,5,.14)
  }
  for(let i=0;i<8;i++){
    const bus=field(), base=47+random()*30
    const rumble=noise(bus.input,base*2,1.3,.84)
    noise(bus.input,740+random()*450,.8,.18)
    noise(bus.input,2700,1.2,.036)
    const motor=tone(bus.input,base,.051,'triangle'), harmonic=tone(bus.input,base*2,.021)
    engines.push({bus,base,motor,harmonic,rumble})
  }
}
toggle.onclick=async()=>{
  try {
    if(!ctx)initialize()
    active=!active
    if(active){await ctx.resume();prevStep=-1}
    master.gain.setTargetAtTime(active?.84:0,ctx.currentTime,.055)
    if(!active)setTimeout(()=>{if(!active)ctx.suspend()},300)
    paint()
  }catch{active=false;toggle.textContent='Audio unavailable'}
}
document.addEventListener('visibilitychange',()=>{
  if(ctx&&active){if(document.hidden)ctx.suspend();else ctx.resume()}
})
function tap(dest,f,q,volume,duration,offset=0){
  const s=ctx.createBufferSource();s.buffer=white
  const filter=ctx.createBiquadFilter()
  filter.type='bandpass';filter.Q.value=q;filter.frequency.value=f
  const amp=gain(dest,0),t=ctx.currentTime+offset
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(volume,t+.006)
  amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
  s.connect(filter);filter.connect(amp);s.start(t,random()*5);s.stop(t+duration)
}
export function sound(X,Z,yaw,elapsed,walk){
  if(!active||!ctx||ctx.state!=='running')return
  const t=ctx.currentTime
  if(t-lastPaint<.033)return
  lastPaint=t
  engines.forEach(({bus,base,motor,harmonic,rumble},i)=>{
    const dir=i%2?1:-1,dx=((elapsed*6+i*87)%370-145)*dir+45-X,dz=dir*2-Z
    const dist=hypot(dx,dz)
    bus.place(dx,dz,yaw,1/(1+(dist/8)**1.48))
    const hz=base*(1-.023*dir*dx/Math.max(1,dist)+.019*sin(i+elapsed*1.32))
    motor.frequency.setTargetAtTime(hz,t,.08)
    harmonic.frequency.setTargetAtTime(hz*2.01,t,.08)
    rumble.frequency.setTargetAtTime(hz*2.2,t,.08)
  })
  avenue.place(178-X,0,yaw,.68/(1+Math.abs(178-X)/30))
  const d=hypot(8-X,-57-Z)
  cafe.place(8-X,-57-Z,yaw,.94/(1+(d/10)**2))
  if(d<19&&t>nextChime){
    for(const f of [1280,1960,3530])tap(cafe.input,f,58,.45,.42)
    tap(cafe.input,2300,35,.32,.29,.17)
    nextChime=t+2+random()*6
  }
  const step=Math.floor(walk/Math.PI)
  if(prevStep!==step&&prevStep>=0){
    tap(master,140+random()*48,1.2,.93,.165)
    tap(master,1100+random()*470,1,.17,.14,.023)
    tap(master,2850,1,.06,.095,.065)
  }
  prevStep=step
}
