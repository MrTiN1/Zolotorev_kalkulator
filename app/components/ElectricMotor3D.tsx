"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Waves } from "lucide-react";

type Props = { powerKw: number; torqueNm: number | null; rpm: number; synchronousRpm: number; slipPercent: number | null };

export default function ElectricMotor3D({ powerKw, torqueNm, rpm, synchronousRpm, slipPercent }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const live = useRef({ rpm, powerKw, torqueNm });
  const controls = useRef({ shownRpm: Math.max(100, Math.min(6000, Math.abs(rpm) || 1500)), spin: 0.3, flux: true, reverse: false, paused: false });
  const [shownRpm, setShownRpm] = useState(Math.max(100, Math.min(6000, Math.abs(rpm) || 1500)));
  const [spin, setSpin] = useState(0.3);
  const [flux, setFlux] = useState(true);
  const [reverse, setReverse] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => { live.current = { rpm, powerKw, torqueNm }; }, [rpm, powerKw, torqueNm]);
  useEffect(() => {
    if (rpm) setShownRpm(Math.max(100, Math.min(6000, Math.abs(rpm))));
  }, [rpm]);
  useEffect(() => { controls.current = { shownRpm, spin, flux, reverse, paused }; }, [shownRpm, spin, flux, reverse, paused]);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = { yaw: 0.58, pitch: 0.3, zoom: 1, angle: 0, field: 0, dragging: false, x: 0, y: 0, last: performance.now() };
    let frame = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize); observer.observe(wrap); resize();
    const project = (x:number,y:number,z:number,w:number,h:number) => {
      const cy=Math.cos(s.yaw), sy=Math.sin(s.yaw), cp=Math.cos(s.pitch), sp=Math.sin(s.pitch);
      const x1=x*cy-z*sy, z1=x*sy+z*cy, y2=y*cp-z1*sp, z2=y*sp+z1*cp;
      const scale=570*s.zoom/(610+z2);
      return {x:w*.5+x1*scale,y:h*.51+y2*scale,scale};
    };
    const line = (a:{x:number;y:number;z:number},b:{x:number;y:number;z:number},thick:number,color:string,w:number,h:number) => {
      const p=project(a.x,a.y,a.z,w,h), q=project(b.x,b.y,b.z,w,h);
      ctx.strokeStyle=color;ctx.lineWidth=thick;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
    };
    const ring = (z:number,r:number,stroke:string,fill:string,w:number,h:number) => {
      ctx.beginPath();
      for(let i=0;i<=56;i++){const a=i/56*Math.PI*2,p=project(Math.cos(a)*r,Math.sin(a)*r,z,w,h);if(!i)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2.2;ctx.stroke();
    };
    const render = (now:number) => {
      const dt=Math.min(.05,(now-s.last)/1000);s.last=now;
      const r=wrap.getBoundingClientRect(),w=r.width,h=r.height;
      const ctl=controls.current;
      if(!ctl.paused){const direction=ctl.reverse?-1:1, speed=(ctl.shownRpm/60)*Math.PI*2*.18*direction;s.angle=(s.angle+speed*dt)%(Math.PI*2);s.field=(s.field+speed*1.15*dt)%(Math.PI*2);}
      if(!s.dragging&&ctl.spin>0)s.yaw+=ctl.spin*dt*.65;
      ctx.clearRect(0,0,w,h);
      const outer=112,inner=82,rotor=54,half=76;
      ring(half,outer,"#64748b","rgba(15,23,42,.68)",w,h);
      ring(half,inner,"#334155","rgba(2,6,23,.72)",w,h);
      for(let i=0;i<18;i++){const a=i/18*Math.PI*2,x=Math.cos(a)*(outer+3),y=Math.sin(a)*(outer+3);line({x,y,z:-half},{x,y,z:half},2,"rgba(148,163,184,.48)",w,h);}
      const phaseColors=["#f59e0b","#fb7185","#a78bfa"];\n      for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=Math.cos(a)*97,y=Math.sin(a)*97,phase=i%3,phaseAngle=phase*2*Math.PI/3,pulse=.35+.65*(.5+.5*Math.cos(s.field-phaseAngle)),color=phaseColors[phase];ctx.globalAlpha=.35+pulse*.65;line({x,y,z:-half*.9},{x,y,z:half*.9},6,color,w,h);const p=project(x,y,-half*.9,w,h);ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(3,7*p.scale),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
      ring(half*.83,rotor,"#0ea5e9","rgba(14,116,144,.48)",w,h);\n      // Короткозамыкающие кольца беличьей клетки\n      ring(half*.84,rotor*.91,"#7dd3fc","rgba(56,189,248,.08)",w,h);
      for(let i=0;i<14;i++){const a=s.angle+i/14*Math.PI*2,x=Math.cos(a)*rotor*.78,y=Math.sin(a)*rotor*.78;line({x,y,z:-half*.84},{x,y,z:half*.84},3.2,"#38bdf8",w,h);}
      for(let i=0;i<4;i++){const a=s.angle+i*Math.PI/2;line({x:Math.cos(a)*12,y:Math.sin(a)*12,z:-half*.84},{x:Math.cos(a)*rotor,y:Math.sin(a)*rotor,z:-half*.84},2.5,i%2?"#34d399":"#bae6fd",w,h);}
      ring(-half*.84,rotor,"#38bdf8","rgba(15,23,42,.72)",w,h);\n      ring(-half*.84,rotor*.91,"#7dd3fc","rgba(56,189,248,.06)",w,h);
      line({x:0,y:0,z:-half-52},{x:0,y:0,z:half+35},9,"#cbd5e1",w,h);
      ring(-half-52,10,"#e2e8f0","#94a3b8",w,h);
      if(ctl.flux){const x=Math.cos(s.field)*68,y=Math.sin(s.field)*68;line({x:0,y:0,z:-half-12},{x,y,z:-half-12},3.5,"#34d399",w,h);const p=project(x,y,-half-12,w,h);ctx.fillStyle="#34d399";ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fill();}
      ring(-half,outer,"#94a3b8","rgba(15,23,42,.08)",w,h);
      frame=requestAnimationFrame(render);
    };
    frame=requestAnimationFrame(render);
    const down=(e:PointerEvent)=>{s.dragging=true;s.x=e.clientX;s.y=e.clientY;wrap.setPointerCapture(e.pointerId);};
    const move=(e:PointerEvent)=>{if(!s.dragging)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;s.x=e.clientX;s.y=e.clientY;s.yaw+=dx*.008;s.pitch=Math.max(-1.1,Math.min(1.1,s.pitch+dy*.008));};
    const up=()=>{s.dragging=false;};
    const wheel=(e:WheelEvent)=>{e.preventDefault();s.zoom=Math.max(.55,Math.min(1.85,s.zoom*(e.deltaY>0?.92:1.08)));};
    wrap.addEventListener("pointerdown",down);wrap.addEventListener("pointermove",move);wrap.addEventListener("pointerup",up);wrap.addEventListener("pointercancel",up);wrap.addEventListener("wheel",wheel,{passive:false});
    return()=>{cancelAnimationFrame(frame);observer.disconnect();wrap.removeEventListener("pointerdown",down);wrap.removeEventListener("pointermove",move);wrap.removeEventListener("pointerup",up);wrap.removeEventListener("pointercancel",up);wrap.removeEventListener("wheel",wheel);};
  }, []);

  const shownPower = live.current.powerKw > 0 ? live.current.powerKw : powerKw;
  const shownTorque = live.current.torqueNm ?? torqueNm ?? (shownPower*9550/Math.max(shownRpm,1));
  return <section className="motor3d-card" aria-label="Интерактивная 3D-модель асинхронного электродвигателя">
    <header className="motor3d-head"><div><h2>3D-модель электродвигателя</h2><p>Ротор · статор · вращающееся магнитное поле</p></div><div className="motor3d-badges"><span>{shownPower.toFixed(1)} кВт</span><span>{shownTorque.toFixed(1)} Н·м</span><span>{(reverse?-shownRpm:shownRpm)} об/мин</span><span>nₛ {synchronousRpm.toFixed(0)}</span><span>s {slipPercent === null ? "—" : `${slipPercent.toFixed(2)}%`}</span></div></header>
    <div className="motor3d-canvas" ref={wrapRef}><canvas ref={canvasRef}/><div className="motor3d-legend"><span><i className="phase-a"/>Фаза A</span><span><i className="phase-b"/>Фаза B</span><span><i className="phase-c"/>Фаза C</span><span><i className="rotor-dot"/>Бел. клетка ротора</span><span><i className="field-dot"/>Поле</span></div><small className="motor3d-hint">Потяните, чтобы повернуть · Колесо — масштаб</small></div>
    <div className="motor3d-controls"><label><span>Обороты ротора <b>{reverse?-shownRpm:shownRpm} об/мин</b></span><input type="range" min="100" max="6000" step="50" value={shownRpm} onChange={e=>setShownRpm(Number(e.target.value))}/></label><label><span>Автоповорот камеры <b>{spin.toFixed(2)}×</b></span><input type="range" min="0" max="1.5" step=".05" value={spin} onChange={e=>setSpin(Number(e.target.value))}/></label><div className="motor3d-buttons"><button className={flux?"on":""} onClick={()=>setFlux(!flux)}><Waves size={14}/> Поле {flux?"ВКЛ":"ВЫКЛ"}</button><button className={reverse?"on":""} onClick={()=>setReverse(!reverse)}><RotateCcw size={14}/> Реверс</button><button className={paused?"on":""} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?"Пуск":"Пауза"}</button></div></div>
  </section>;
}
