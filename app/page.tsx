'use client';

import { useMemo, useState } from 'react';
import { Search, ArrowUpRight, Activity, Check, Calculator, ArrowRight, ArrowUp, Plus, Minus } from 'lucide-react';

type Mode = 'power' | 'current';
const preset = { name: 'АИР132М4 · демонстрационный пример', power: 11, voltage: 380, frequency: 50, poles: 4, speed: 1450, eta: 0.875, cos: 0.79 };
const fmt = (n: number, digits = 2) => Number.isFinite(n) ? n.toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';

export default function Home() {
  const [mode, setMode] = useState<Mode>('power');
  const [query, setQuery] = useState('');
  const [power, setPower] = useState('11');
  const [current, setCurrent] = useState('24.18');
  const [voltage, setVoltage] = useState('380');
  const [frequency, setFrequency] = useState('50');
  const [poles, setPoles] = useState('4');
  const [speed, setSpeed] = useState('1450');
  const [eta, setEta] = useState('0.875');
  const [cos, setCos] = useState('0.79');
  const [startRatio, setStartRatio] = useState('6');
  const [showExtra, setShowExtra] = useState(false);
  const [calculated, setCalculated] = useState(true);
  const [error, setError] = useState('');

  const result = useMemo(() => {
    const U = Number(voltage), f = Number(frequency), p = Number(poles), eff = Number(eta), pf = Number(cos);
    const entered = Number(mode === 'power' ? power : current);
    if (![U, f, p, eff, pf, entered].every(Number.isFinite) || U <= 0 || f <= 0 || p <= 0 || entered <= 0 || eff <= 0 || eff > 1 || pf <= 0 || pf > 1) return null;
    const pOut = mode === 'power' ? entered : Math.sqrt(3) * U * entered * eff * pf / 1000;
    const i = mode === 'power' ? pOut * 1000 / (Math.sqrt(3) * U * eff * pf) : entered;
    const nSync = 120 * f / p;
    const n = Number(speed);
    const ratio = Number(startRatio);
    return {
      pOut, pIn: pOut / eff, i, nSync,
      torque: n > 0 ? 9550 * pOut / n : null,
      slip: n > 0 ? (nSync - n) / nSync * 100 : null,
      startI: ratio > 0 ? i * ratio : null
    };
  }, [mode, power, current, voltage, frequency, poles, speed, eta, cos, startRatio]);

  const applyPreset = () => {
    setQuery(preset.name); setPower(String(preset.power)); setVoltage(String(preset.voltage));
    setFrequency(String(preset.frequency)); setPoles(String(preset.poles)); setSpeed(String(preset.speed));
    setEta(String(preset.eta)); setCos(String(preset.cos)); setMode('power'); setCalculated(false);
  };
  const calculate = () => {
    if (!result) { setError('Проверьте значения: мощность, ток, напряжение и частота должны быть больше нуля; КПД и cos φ — от 0 до 1.'); setCalculated(false); return; }
    setError(''); setCalculated(true);
  };
  const reset = () => {
    setMode('power'); setQuery(''); setPower('11'); setCurrent('24.18'); setVoltage('380');
    setFrequency('50'); setPoles('4'); setSpeed('1450'); setEta('0.875'); setCos('0.79');
    setStartRatio('6'); setShowExtra(false); setError(''); setCalculated(false);
  };
  const change = (fn: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { fn(e.target.value); setCalculated(false); };

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-icon">Z</span> ZoloCalc<span className="blue">.</span></a><nav><a href="#calculator">Калькулятор</a><a href="#formulas">Формулы</a></nav><span className="top-note"><i/> ИНЖЕНЕРНЫЙ ИНСТРУМЕНТ</span></header>
    <section className="hero" id="top"><div className="hero-copy"><div className="eyebrow"><i/> ЭЛЕКТРОТЕХНИЧЕСКИЕ РАСЧЁТЫ</div><h1>Калькулятор<br/><em>электродвигателя</em></h1><p>Расчёт основных параметров трёхфазного асинхронного двигателя. Введите данные с шильдика или задайте характеристики вручную.</p><div className="hero-steps"><span><b>01</b> Введите параметры</span><span className="dash"/><span><b>02</b> Получите результат</span></div></div><div className="ascii-engine-wrap" aria-label="ASCII-изображение электродвигателя"><div className="ascii-engine-label">АСИНХРОННЫЙ ДВИГАТЕЛЬ <span>3~</span></div><pre className="ascii-engine">{`             ______________________
        ____/  __________________  \\____
   ____/     /  /              \\  \\     \\____
  |________/__/________________\\__\\_________|
  |        |  |  |  |  |  |  |  |  |          |
  |________|__|__|__|__|__|__|__|__|__________|
            \\______________________/
                 ||||||||||||
  ===============||||||||||||||================
                 ||||||||||||
`}</pre><div className="ascii-engine-foot"><span>ЭЛЕКТРОПРИВОД</span><span>50 Hz · 3 PH</span></div></div></section>
    <section className="workspace" id="calculator"><div className="section-title"><div><div className="eyebrow dark">РАСЧЁТНЫЙ МОДУЛЬ</div><h2>Параметры двигателя</h2></div><span>ШАГ 01 <b>/</b> 02</span></div>
      <div className="layout"><section className="form-card"><div className="card-heading"><div><span className="number">01</span><h3>Исходные данные</h3></div><small>РУЧНОЙ ВВОД ИЛИ ПРЕСЕТ</small></div>
        <div className="preset"><label htmlFor="preset">Марка двигателя <small>необязательно</small></label><div className="search"><span className="search-icon"><Search size={17} strokeWidth={1.8} /></span><input id="preset" value={query} onChange={change(setQuery)} placeholder="Например, АИР132М4"/><button onClick={applyPreset}>Пример <ArrowUpRight size={15} /></button></div><p>Демонстрационный пример заполняет параметры автоматически. Для точного расчёта сверяйте значения с паспортом двигателя.</p></div>
        <div className="separator"/><label className="label">Способ ввода</label><div className="switch"><button className={mode==='power'?'active':''} onClick={()=>{setMode('power');setCalculated(false)}}>По мощности <small>кВт</small></button><button className={mode==='current'?'active':''} onClick={()=>{setMode('current');setCalculated(false)}}>По току <small>А</small></button></div>
        <div className="subhead">ПАРАМЕТРЫ ДВИГАТЕЛЯ</div><div className="fields">
          <div className="field wide"><label htmlFor="main">{mode==='power'?'Мощность на валу P₂':'Номинальный ток I'} <small>{mode==='power'?'кВт':'А'}</small></label><input id="main" className="main-input" type="number" min="0" step="any" value={mode==='power'?power:current} onChange={change(mode==='power'?setPower:setCurrent)}/><div className="quick">{(mode==='power'?['0.55','1.1','2.2','4','7.5','11','22','45','90']:['1.2','2.5','4.8','8.6','15','24','42','85']).map(v=><button key={v} className={(mode==='power'?power:current)===v?'selected':''} onClick={()=>{mode==='power'?setPower(v):setCurrent(v);setCalculated(false)}}>{v.replace('.',',')}</button>)}</div></div>
          <div className="field"><label htmlFor="voltage">Напряжение U <small>В</small></label><select id="voltage" value={voltage} onChange={change(setVoltage)}>{['220','380','400','660','690'].map(v=><option key={v}>{v}</option>)}</select></div>
          <div className="field"><label htmlFor="frequency">Частота f <small>Гц</small></label><select id="frequency" value={frequency} onChange={change(setFrequency)}><option>50</option><option>60</option></select></div>
          <div className="field"><label htmlFor="poles">Число полюсов 2p</label><select id="poles" value={poles} onChange={change(setPoles)}>{[['2','2 (3000 об/мин)'],['4','4 (1500 об/мин)'],['6','6 (1000 об/мин)'],['8','8 (750 об/мин)'],['10','10 (600 об/мин)'],['12','12 (500 об/мин)']].map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></div>
          <div className="field"><label htmlFor="speed">Скорость с шильдика <small>об/мин</small></label><input id="speed" type="number" min="0" placeholder="Например, 1450" value={speed} onChange={change(setSpeed)}/></div>
          <div className="field"><label htmlFor="eta">КПД η <small>0–1</small></label><input id="eta" type="number" min="0.01" max="1" step="0.001" value={eta} onChange={change(setEta)}/></div>
          <div className="field"><label htmlFor="cos">Коэффициент cos φ</label><input id="cos" type="number" min="0.01" max="1" step="0.01" value={cos} onChange={change(setCos)}/></div>
        </div>
        <div className="subhead spaced">ПУСКОВЫЕ ХАРАКТЕРИСТИКИ</div><div className="fields"><div className="field"><label htmlFor="start">Режим пуска</label><select id="start" value={startRatio} onChange={change(setStartRatio)}><option value="4">Лёгкий · ×4</option><option value="6">Нормальный · ×6</option><option value="7.5">Тяжёлый · ×7,5</option><option value="8">Повышенный · ×8</option></select></div><div className="field"><label htmlFor="ratio">Кратность Iп / Iн</label><input id="ratio" type="number" min="0.1" step="0.1" value={startRatio} onChange={change(setStartRatio)}/></div></div>
        <button className="advanced" onClick={()=>setShowExtra(!showExtra)}>{showExtra?'Скрыть примечание':'Дополнительные параметры'}<span>{showExtra?<Minus size={16}/>:<Plus size={16}/>}</span></button>{showExtra&&<p className="note">Кратность пускового тока является оценкой. Фактическое значение зависит от двигателя и схемы пуска — для точного расчёта используйте паспортные данные.</p>}
        {error&&<p className="error">{error}</p>}<div className="actions"><button className="primary" onClick={calculate}>Рассчитать параметры <ArrowRight size={17} /></button><button className="reset" onClick={reset}>Сбросить</button></div>
      </section>
      <aside className="results"><div className="card-heading"><div><span className="number light">02</span><h3>Результат</h3></div><span className="result-symbol"><Activity size={20} strokeWidth={1.7} /></span></div>{result&&calculated?<><div className="main-result"><small><Activity size={13} /> НОМИНАЛЬНЫЙ ТОК</small><strong>{fmt(result.i)} <i>А</i></strong><span>Расчётное значение при {fmt(Number(voltage),0)} В</span></div><div className="result-rows"><Result label="Мощность на валу" value={fmt(result.pOut)+' кВт'}/><Result label="Потребляемая мощность" value={fmt(result.pIn)+' кВт'}/><Result label="Номинальный момент" value={result.torque===null?'—':fmt(result.torque)+' Н·м'}/><Result label="Синхронная скорость" value={fmt(result.nSync,0)+' об/мин'}/><Result label="Скольжение" value={result.slip===null?'—':fmt(result.slip)+' %'}/><Result label="Оценка пускового тока" value={result.startI===null?'—':fmt(result.startI)+' А'}/></div><p className="success"><Check size={15} /> Расчёт выполнен по введённым параметрам.</p></>:<div className="empty"><b><Calculator size={27} strokeWidth={1.6} /></b><h4>Здесь появится результат</h4><p>Заполните параметры двигателя и нажмите «Рассчитать параметры».</p></div>}<p className="disclaimer">Расчёт носит справочный характер. Для проектирования и выбора защитной аппаратуры сверяйте результаты с паспортом двигателя и нормативной документацией.</p></aside></div>
    </section>
    <section className="formulas" id="formulas"><div><div className="eyebrow dark">ПРИНЦИП РАСЧЁТА</div><h2>Понятные формулы.<br/><em>Прозрачный результат.</em></h2></div><div className="formula-list"><Result label="Номинальный ток" value="I = P₂ / (√3 · U · η · cos φ)"/><Result label="Момент на валу" value="M = 9550 · P₂ / n"/><Result label="Синхронная скорость" value="nₛ = 120 · f / 2p"/><Result label="Скольжение" value="s = (nₛ − n) / nₛ · 100%"/></div></section>
    <footer><a className="brand" href="#top"><span className="brand-icon">Z</span> ZoloCalc<span className="blue">.</span></a><span>Инструмент для предварительных инженерных расчётов</span><a href="#top">Наверх <ArrowUp size={15} /></a></footer>
  </main>;
}
function Result({label,value}:{label:string;value:string}) { return <div className="result-row"><span>{label}</span><b>{value}</b></div>; }
