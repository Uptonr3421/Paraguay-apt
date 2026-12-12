import * as T from './three.js'

// All figures share three draw calls. Coordinates within each figure are
// lateral, up, forward, measured in metres before individual scaling.
export function crowd(scene) {
  const people=[], material=new T.MeshLambertMaterial()
  let seed=852
  const rand=()=>((seed=48271*seed%2147483647)/2147483647)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const add=(axis,lane,start,dir,speed=1.12+rand()*.31)=>{
    people.push({axis,lane,start,dir,speed,phase:rand(),size:.88+.19*rand(),
      skin:pick([0xd79571,0xd59978,0x8f5640,0xc48159,0x945a45,0xf1b68f]),
      hair:pick([0x251b1b,0x352422,0x19181f,0x6f4832,0x3c251e]),
      shirt:pick([0xe49b52,0x45908e,0x974657,0x5182b8,0xe1ddd3,0x596275,0x7f9e8a,0xc8aa81]),
      pants:pick([0x232631,0x443a3c,0x364566,0x252d42,0x6c5b4c]),bag:rand()<.35,
      long:rand()<.4,shoe:pick([0x352525,0xded5bb,0x272635]),width:.91+rand()*.18})
  }
  // Santa Ana, side streets and the cross street. Each direction has a lane.
  for(const [lane,start,dir] of [[-7,-24,1],[-6,-9,-1],[6,-25,1],[7,-16,-1],[6,-5,1],[7,-41,-1],[-6,-54,-1],[-7,-68,1],[6,18,1],[7,47,-1],[-7,32,1],[-6,11,-1],[6,-76,1],[7,70,-1]])add(true,lane,start,dir)
  for(let i=0;i<22;i++) add(false,(i%2?1:-1)*(i%4<2?6:7),i*14-95+rand()*6,i%4<2?1:-1)
  for(const road of [-80,92,178])for(let j=0;j<5;j++)add(true,road+(j%2?6:-7),j*30-54,j%2?1:-1)
  function batch(g,m=material){
    let mesh=new T.InstancedMesh(g,m,people.length*32)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  }
  const round=batch(new T.SphereGeometry(.5,8,6))
  const tube=batch(new T.LatheGeometry([[0,-.5],[.36,-.47],[.46,-.25],[.5,.29],[.45,.46],[0,.5]].map(([r,y])=>new T.Vector2(r,y)),8))
  const shade=batch(new T.CircleGeometry(.5,12).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false}))
  const ob=new T.Object3D(),c=new T.Color()
  const tau=2*Math.PI
  return function animate(t){
    shade.count=round.count=tube.count=0
    for(const p of people){
      const {axis,lane,dir,size,skin,hair,shirt,pants,width}=p
      const length=axis?205:335,pos=((p.start+dir*t*p.speed+110)%length+length)%length-110
      const x=axis?lane:pos,z=axis?pos:lane,angle=axis?(dir===1?0:Math.PI):dir*Math.PI/2
      const cycle=(t*p.speed/(1.36*size)+p.phase)%1
      const bob=.021*Math.cos(2*tau*(cycle-.25)),hip=.898+bob
      const sway=.022*Math.sin(tau*cycle)
      function piece(mesh,a,y,b,w,h,d,col,tilt=0){
        ob.position.set(x+size*dir*(axis?a:b),.168+y*size,z+size*dir*(axis?b:-a))
        ob.scale.set(w*size,h*size,d*size)
        ob.rotation.set(tilt,angle,0,'YXZ')
        ob.updateMatrix()
        const i=mesh.count++
        mesh.setMatrixAt(i,ob.matrix)
        mesh.setColorAt(i,c.setHex(col))
      }
      function link(a,y,b,Y,B,w,col){
        piece(tube,a,(y+Y)/2,(b+B)/2,w,Math.hypot(Y-y,B-b)+w*.51,w*1.04,col,Math.atan2(B-b,Y-y))
      }
      piece(shade,0,.003,-.07,.62,1,1.1,0x12101f)
      piece(round,sway,hip,.004,.354*width,.26,.261,pants)
      piece(tube,sway,hip+.286,.022,.408*width,.57,.272,shirt,.08)
      piece(round,sway,hip+.51,.04,.463*width,.165,.245,shirt)
      piece(tube,sway,hip+.595,.043,.129,.19,.138,skin)
      piece(round,sway,hip+.745,.067,.188,.262,.218,skin)
      piece(round,sway,hip+.796,.035,.208,.21,.222,hair)
      piece(round,sway,hip+.733,.17,.04,.049,.036,skin)
      if(p.long)piece(round,sway,hip+.655,-.025,.226,.35,.152,hair)
      if(p.bag)piece(tube,sway,hip+.27,-.16,.32,.42,.19,0x533b31)
      for(let s of [-1,1]){
        piece(round,sway+.036*s,hip+.76,.163,.021,.011,.013,0x32251f)
        if(p.bag)piece(tube,sway+.144*s,hip+.37,.124,.043,.385,.063,0x533b31)
        // Planted foot moves backward at the walker's exact speed.
        const f=(cycle+(s===1?.5:0))%1, swing=Math.max(0,(f-.52)/.48)
        const foot=f<=.52?(.26-f)*1.36:-.3536*Math.cos(Math.PI*swing)
        const ankle=.086+.135*Math.sin(Math.PI*swing)
        const dy=hip-ankle,dist=Math.hypot(foot,dy),k=Math.sqrt(Math.max(0,.438**2-.25*dist*dist))/dist
        const kneeY=(hip+ankle)/2+foot*k,kneeZ=foot/2+dy*k
        const a=s*.091+sway*.48
        link(a,kneeY,kneeZ,hip,0,.173,pants)
        link(a,ankle,foot,kneeY,kneeZ,.131,pants)
        piece(round,a,ankle-.022,foot+.048,.117,.119,.273,p.shoe)
        piece(round,a,ankle-.063,foot+.048,.115,.04,.27,0x9d9388)
        const shoulder=s*.224*width+sway,arm=.47*Math.cos(tau*f)
        const elbowY=hip+.49-.28*Math.cos(arm),elbowZ=.05-.28*Math.sin(arm)
        const wristY=elbowY-.26*Math.cos(arm-.38),wristZ=elbowZ-.26*Math.sin(arm-.38)
        link(shoulder,elbowY,elbowZ,hip+.49,.05,.121,shirt)
        link(shoulder,wristY,wristZ,elbowY,elbowZ,.09,skin)
        piece(round,shoulder,wristY-.044,wristZ+.018,.077,.143,.098,skin)
      }
    }
    for(let m of [round,tube,shade])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
}
