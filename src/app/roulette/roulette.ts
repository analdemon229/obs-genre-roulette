import
{
  AfterViewInit, Component, ElementRef, HostListener, ViewChild, signal
} from '@angular/core';
import {CommonModule} from '@angular/common';

type Params={
  items: string[];
  speed: number;
  rotations: number;
  confetti: boolean;
  border: number;
  colors: string[];
  textColor: string;
};

@Component({
  selector: 'app-wheel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './roulette.html',
  styleUrl: './roulette.scss',
})
export class WheelRoulette implements AfterViewInit
{
  @ViewChild('canvas', {static: true}) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('btn', {static: true}) btnRef!: ElementRef<HTMLButtonElement>;

  spinning=signal(false);
  winner=signal<string>('—');

  private ctx!: CanvasRenderingContext2D;
  private params!: Params;

  private dpr=Math.max(1, devicePixelRatio||1);
  private size=800;
  private cx=400;
  private cy=400;
  private radius=360;
  private angle=0;
  private startAngle=-Math.PI/2;

  ngAfterViewInit(): void
  {
    this.params=this.readParams();
    this.initCanvas();
    this.draw();
    addEventListener('resize', () => this.fitCssSize());
  }

  private readParams(): Params
  {
    const q=new URLSearchParams(location.search);
    const rawItems=q.get('items');
    const items=rawItems
      ? rawItems.split(',').map(s => s.trim()).filter(Boolean)
      :['Поп', 'Хип-хоп', 'Рок', 'Танцевальная музыка', 'Шансон', 'Фонк для качков', 'Инди', 'DnB', 'Дрилл'];
    const uniq=Array.from(new Set(items));

    const speed=Math.max(800, Number(q.get('speed'))||2600);
    const rotations=Math.max(2, Number(q.get('rot'))||5);
    const confetti=q.get('confetti')!=='0';
    const border=Math.max(6, Number(q.get('border'))||14);

    const c1=q.get('c1')? decodeURIComponent(q.get('c1')!):getComputedStyle(document.documentElement).getPropertyValue('--c1')||'#e53935';
    const c2=q.get('c2')? decodeURIComponent(q.get('c2')!):getComputedStyle(document.documentElement).getPropertyValue('--c2')||'#ff9800';
    const textColor=q.get('tc')? decodeURIComponent(q.get('tc')!):'#fff';

    return {items: uniq, speed, rotations, confetti, border, colors: [c1, c2], textColor};
  }


  private initCanvas(): void
  {
    const canvas=this.canvasRef.nativeElement;
    this.fitCssSize();

    this.size=Math.round(Math.min(window.innerWidth, window.innerHeight)*0.9)||800;
    this.size=Math.min(Math.max(this.size, 600), 1200);
    this.dpr=Math.max(1, devicePixelRatio||1);

    canvas.width=this.size*this.dpr;
    canvas.height=this.size*this.dpr;
    canvas.style.width=`${this.size}px`;
    canvas.style.height=`${this.size}px`;

    this.ctx=canvas.getContext('2d', {alpha: true})!;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.cx=this.size/2;
    this.cy=this.size/2;
    this.radius=this.size*0.45;
  }

  private fitCssSize(): void
  {
    const c=this.canvasRef.nativeElement;
    const side=Math.min(window.innerWidth, window.innerHeight)*0.9;
    c.style.width=`${side}px`;
    c.style.height=`${side}px`;
  }


  private draw(): void
  {
    const ctx=this.ctx;
    const {items, border, colors, textColor}=this.params;
    const n=items.length;
    const sector=(Math.PI*2)/n;

    ctx.clearRect(0, 0, this.size, this.size);

    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius+border+10, 0, Math.PI*2);
    ctx.fillStyle='rgba(0,0,0,.25)';
    ctx.filter='blur(24px)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(this.angle);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius+border, 0, Math.PI*2);
    ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--edge')||'#1e2630';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(this.angle);
    for(let i=0; i<n; i++)
    {
      const a0=this.startAngle+i*sector;
      const a1=a0+sector;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, this.radius, a0, a1);
      ctx.closePath();
      ctx.fillStyle=colors[i%colors.length];
      ctx.fill();

      ctx.lineWidth=2;
      ctx.strokeStyle='rgba(0,0,0,.25)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a0)*this.radius, Math.sin(a0)*this.radius);
      ctx.stroke();

      const mid=a0+sector/2;
      const rx=Math.cos(mid)*(this.radius*0.72);
      const ry=Math.sin(mid)*(this.radius*0.72);
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(mid+Math.PI/2);
      ctx.fillStyle=textColor;
      ctx.font=`${Math.max(14, this.size*0.035)}px Inter, system-ui, Arial`;
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      const txt=items[i];
      const maxW=this.radius*0.9;
      let t=txt;
      while(ctx.measureText(t).width>maxW&&t.length>2) t=t.slice(0, -2)+'…';
      ctx.fillText(t, 0, 0);
      ctx.restore();
    }
    ctx.restore();


    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(16, this.size*0.045), 0, Math.PI*2);
    ctx.fillStyle='#fff';
    ctx.shadowColor='rgba(0,0,0,.35)';
    ctx.shadowBlur=18;
    ctx.fill();
    ctx.restore();


    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.lineWidth=Math.max(6, border);
    ctx.strokeStyle=(getComputedStyle(document.documentElement).getPropertyValue('--accent')||'#ffcd3c').trim();
    ctx.beginPath();
    ctx.arc(0, 0, this.radius+border/2, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }

  async spin(): Promise<void>
  {
    if(this.spinning()||this.params.items.length===0) return;
    this.spinning.set(true);
    this.btnRef.nativeElement.disabled=true;

    const {items, rotations}=this.params;
    const n=items.length;
    const sector=(Math.PI*2)/n;

    const winnerIndex=Math.floor(Math.random()*n);

    const centerTarget=this.startAngle;
    const centerOfSector=this.startAngle+(winnerIndex+0.5)*sector;

    const need=this.normalizeAngle(centerTarget-(centerOfSector+this.angle));
    const total=need+rotations*Math.PI*2+(Math.random()-0.5)*(sector*0.3);

    const from=this.angle;
    const to=this.angle+total;

    await this.animate(this.params.speed, this.easeOutCubic, v =>
    {
      this.angle=from+(to-from)*v;
      this.draw();
    });

    this.angle=this.normalizeAngle(this.angle);

    this.winner.set(items[winnerIndex]);
    this.pulseWinner();
    if(this.params.confetti) this.fireConfetti();

    this.spinning.set(false);
    this.btnRef.nativeElement.disabled=false;
  }

  private normalizeAngle(a: number): number
  {
    const tau=Math.PI*2;
    return ((a%tau)+tau)%tau;
  }

  private animate(ms: number, ease: (t: number) => number, onUpdate: (v: number) => void): Promise<void>
  {
    return new Promise(res =>
    {
      const t0=performance.now();
      const step=(t: number) =>
      {
        const dt=Math.min(1, (t-t0)/ms);
        const v=ease(dt);
        onUpdate(v);
        if(dt<1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
  }

  private easeOutCubic(t: number) {return 1-Math.pow(1-t, 3);}

  private pulseWinner()
  {
    const el=document.querySelector('.winner') as HTMLElement;
    if(!el) return;
    el.animate([
      {transform: 'scale(1)', textShadow: '0 0 10px rgba(255,255,255,.25)'},
      {transform: 'scale(1.06)', textShadow: '0 0 26px rgba(255,255,255,.6)'},
      {transform: 'scale(1)', textShadow: '0 0 10px rgba(255,255,255,.25)'},
    ], {duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)'});
  }

  private fireConfetti()
  {
    const c=document.createElement('canvas');
    Object.assign(c.style, {position: 'fixed', left: '0', top: '0', width: '100%', height: '100%', pointerEvents: 'none'});
    c.width=innerWidth; c.height=innerHeight; document.body.appendChild(c);
    const ctx=c.getContext('2d')!;
    const colors=['#ffcd3c', '#e53935', '#ff9800', '#06d6a0', '#9b5de5', '#7df9ff'];
    const N=150;
    const p=Array.from({length: N}).map((_, i) => ({
      x: Math.random()*c.width, y: -20-Math.random()*100,
      vx: -2+Math.random()*4, vy: 2+Math.random()*3,
      size: 6+Math.random()*10, rot: Math.random()*Math.PI*2,
      vr: -0.2+Math.random()*0.4, alpha: 1, color: colors[i%colors.length]
    }));
    const loop=() =>
    {
      ctx.clearRect(0, 0, c.width, c.height);
      let alive=false;
      for(const s of p)
      {
        s.x+=s.vx; s.y+=s.vy; s.vy+=0.03; s.rot+=s.vr; s.alpha-=0.006;
        if(s.alpha>0&&s.y<c.height+50) alive=true;
        ctx.save(); ctx.globalAlpha=Math.max(0, s.alpha); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        ctx.fillStyle=s.color; ctx.fillRect(-s.size/2, -s.size/2, s.size, s.size); ctx.restore();
      }
      if(alive) requestAnimationFrame(loop); else document.body.removeChild(c);
    };
    requestAnimationFrame(loop);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent)
  {
    if(e.code==='Space') {e.preventDefault(); void this.spin();}
    if(e.code==='KeyR') {location.reload();}
  }
}
