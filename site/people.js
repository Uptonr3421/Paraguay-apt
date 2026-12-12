import * as T from './three.js'

// All figures share five draw calls. Coordinates within each figure are
// lateral, up, forward, measured in metres before individual scaling.
export function crowd(scene,camera) {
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
  function batch(g,m=material,capacity=32){
    let mesh=new T.InstancedMesh(g,m,people.length*capacity)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  }
  const round=batch(new T.SphereGeometry(.5,18,12),material,42)
  // Smooth ring profiles from chin to crown and from hem to neckline.
  function contour(points){
    return batch(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),24),material,1)
  }
  const head=contour([[0,-.5],[.21,-.48],[.34,-.39],[.43,-.24],[.49,-.06],[.5,.12],[.46,.28],[.34,.41],[.2,.48],[0,.5]])
  const torso=contour([[0,-.5],[.44,-.495],[.46,-.46],[.43,-.29],[.405,-.14],[.43,.04],[.49,.24],[.5,.33],[.47,.39],[.37,.435],[.19,.49],[0,.5]])
  const tube=batch(new T.LatheGeometry([[0,-.5],[.36,-.47],[.46,-.25],[.5,.29],[.45,.46],[0,.5]].map(([r,y])=>new T.Vector2(r,y)),16))
  const shade=batch(new T.CircleGeometry(.5,12).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.36,depthWrite:false}))
  const ob=new T.Object3D(),c=new T.Color()
  // Only submit people who could appear in the current view.
  const view=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),1.35)
  const tau=2*Math.PI
  return function animate(t){
    torso.count=head.count=shade.count=round.count=tube.count=0
    if(camera){
      camera.updateMatrixWorld()
      view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    for(const p of people){
      const {axis,lane,dir,size,skin,hair,shirt,pants,width}=p
      const length=axis?205:335,pos=((p.start+dir*t*p.speed+110)%length+length)%length-110
      const x=axis?lane:pos,z=axis?pos:lane,angle=axis?(dir===1?0:Math.PI):dir*Math.PI/2
      bounds.center.set(x,1,z)
      if(camera&&!view.intersectsSphere(bounds))continue
      const close=!camera||camera.position.distanceToSquared(bounds.center)<225
      const cycle=(t*p.speed/(1.36*size)+p.phase)%1
      const bob=.016*Math.cos(2*tau*(cycle-.25)),hip=.887+bob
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
      const jacket=p.phase<.35, cap=!p.long&&p.phase>.66
      piece(torso,sway,hip+.283,.022,.454*width,jacket?.627:.566,.282,shirt,.065)
      piece(tube,sway,hip+.585,.043,.121,.17,.13,skin)
      piece(round,sway,hip+.55,.041,.186,.06,.182,jacket?pants:shirt)
      if(jacket){
        piece(tube,sway,hip+.28,.159,.014,.49,.013,pants,.064)
        piece(round,sway,hip+.505,-.068,.354,.134,.195,shirt)
      }
      piece(head,sway,hip+.739,.071,.184,.244,.209,skin,-.07)
      piece(round,sway,hip+.804,.048,.202,.165,.223,hair)
      piece(round,sway,hip+.754,.003,.189,.182,.141,hair)
      if(close){
        // Bridge, tip and lower lip follow the narrower chin.
        piece(round,sway,hip+.735,.173,.024,.052,.021,skin,-.21)
        piece(round,sway,hip+.678,.156,.042,.012,.015,skin)
      }
      piece(round,sway,hip+.721,.173,.033,.048,.038,skin)
      piece(round,sway,hip+.687,.162,.049,.009,.012,0x864b43)
      if(p.long){
        piece(round,sway,hip+.664,-.036,.212,.33,.146,hair,.17)
        if(p.phase<.5)piece(round,sway,hip+.834,-.065,.129,.128,.13,hair)
      }else if(cap){
        piece(round,sway,hip+.825,.053,.215,.153,.24,pants)
        piece(round,sway,hip+.8,.175,.19,.024,.168,pants,.09)
      }
      if(p.bag)piece(tube,sway,hip+.27,-.16,.32,.42,.19,0x533b31)
      for(let s of [-1,1]){
        if(close){
          piece(round,sway+.035*s,hip+.747,.166,.028,.012,.011,0xdbc4aa)
          piece(round,sway+.086*s,hip+.772,.081,.027,.084,.058,hair)
          if(p.long)piece(round,sway+.096*s,hip+.67,.014,.058,.238,.095,hair,.16)
        }
        piece(round,sway+.093*s,hip+.727,.054,.032,.062,.04,skin)
        piece(round,sway+.035*s,hip+.747,.168,.021,.011,.012,0x32251f)
        piece(round,sway+.036*s,hip+.765,.166,.037,.009,.012,hair)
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
        const shoulder=s*.221*width+sway,shoulderZ=.05-.032*Math.cos(tau*f)
        const arm=(.34+.15*p.phase)*Math.cos(tau*f)
        const elbowY=hip+.49-.28*Math.cos(arm),elbowZ=shoulderZ-.28*Math.sin(arm)
        const wristY=elbowY-.26*Math.cos(arm-.38),wristZ=elbowZ-.26*Math.sin(arm-.38)
        link(shoulder,elbowY,elbowZ,hip+.49,shoulderZ,.121,shirt)
        link(shoulder,wristY,wristZ,elbowY,elbowZ,.09,jacket?shirt:skin)
        if(close){
          const cuff=jacket?.12:.72
          piece(round,shoulder,elbowY+(hip+.49-elbowY)*cuff,elbowZ+(shoulderZ-elbowZ)*cuff,.133,.19,.14,shirt,arm)
          piece(round,shoulder-s*.032,wristY-.03,wristZ+.046,.035,.072,.036,skin,-.42)
          piece(round,a,ankle+.008,foot+.022,.123,.085,.139,p.shoe)
          piece(round,a,ankle+.028,foot+.062,.089,.023,.063,0xc2b9aa)
        }
        piece(round,shoulder,wristY-.044,wristZ+.018,.077,.143,.098,skin)
      }
    }
    for(let m of [round,tube,shade,torso,head])if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
}
