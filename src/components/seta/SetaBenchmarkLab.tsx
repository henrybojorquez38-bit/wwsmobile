import React, { useState } from 'react';
import { Gauge, Play, Download, Copy, Check } from 'lucide-react';

interface BenchmarkResult {
  timestamp: string;
  algoritmo: string;
  iteraciones: number;
  muestras: number;
  tiempos: number[];
  promedioMs: number;
  minMs: number;
  maxMs: number;
}

export const SetaBenchmarkLab: React.FC = () => {
  const [iteraciones, setIteraciones] = useState(10000);
  const [muestras, setMuestras] = useState(5);
  const [algoritmo, setAlgoritmo] = useState<'sqrt' | 'trig' | 'sort'>('sqrt');
  const [copied, setCopied] = useState(false);

  const [result, setResult] = useState<BenchmarkResult | null>(() => runBench('sqrt', 10000, 5));

  function runBench(algo: 'sqrt' | 'trig' | 'sort', iter: number, samp: number): BenchmarkResult {
    const tiempos: number[] = [];
    const names = {
      sqrt: 'Raíces Cuadradas (Math.sqrt)',
      trig: 'Operaciones Trigonométricas (sin/cos)',
      sort: 'Ordenamiento de Arrays (Sort)',
    };

    for (let m = 0; m < samp; m++) {
      const start = performance.now();
      if (algo === 'sqrt') {
        let acc = 0;
        for (let i = 1; i <= iter; i++) acc += Math.sqrt(i);
        void acc;
      } else if (algo === 'trig') {
        let acc = 0;
        for (let i = 1; i <= iter; i++) acc += Math.sin(i) * Math.cos(i);
        void acc;
      } else {
        const size = Math.min(iter, 2500);
        const arr = new Float64Array(size);
        for (let i = 0; i < size; i++) arr[i] = Math.random();
        arr.sort();
      }
      tiempos.push(Number((performance.now() - start).toFixed(4)));
    }

    const sum = tiempos.reduce((a, b) => a + b, 0);
    return {
      timestamp: new Date().toISOString(),
      algoritmo: names[algo],
      iteraciones: iter,
      muestras: samp,
      tiempos,
      promedioMs: Number((sum / tiempos.length).toFixed(4)),
      minMs: Number(Math.min(...tiempos).toFixed(4)),
      maxMs: Number(Math.max(...tiempos).toFixed(4)),
    };
  }

  const handleRun = () => {
    setResult(runBench(algoritmo, Math.max(100, iteraciones), Math.max(1, Math.min(30, muestras))));
  };

  const handleCopyJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    if (!result) return;
    const rows = ['Muestra,Tiempo_ms', ...result.tiempos.map((t, i) => `Muestra_${i + 1},${t}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codecraft_benchmark_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxBar = result ? Math.max(...result.tiempos, 0.0001) : 1;

  return (
    <div className="bg-neutral-950/85 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-neutral-200 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-950/70 border border-sky-500/40 flex items-center justify-center text-sky-300">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>CodeCraft Benchmark</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-500/30">
                Studio Tool
              </span>
            </h3>
            <p className="text-xs text-neutral-400">
              Suite de diagnóstico, telemetría y rendimiento JS integrada para el Studio de la IA
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end text-xs">
        <div className="md:col-span-3">
          <label className="block text-neutral-400 font-mono mb-1">Iteraciones:</label>
          <input
            type="number"
            value={iteraciones}
            onChange={(e) => setIteraciones(Number(e.target.value))}
            min={100}
            max={5000000}
            className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 font-mono text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-neutral-400 font-mono mb-1">Muestras:</label>
          <input
            type="number"
            value={muestras}
            onChange={(e) => setMuestras(Number(e.target.value))}
            min={1}
            max={30}
            className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 font-mono text-white focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block text-neutral-400 font-mono mb-1">Algoritmo:</label>
          <select
            value={algoritmo}
            onChange={(e) => setAlgoritmo(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="sqrt">Raíces Cuadradas (Math.sqrt)</option>
            <option value="trig">Operaciones Trigonométricas (sin/cos)</option>
            <option value="sort">Ordenamiento de Arrays (Sort)</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <button
            onClick={handleRun}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Ejecutar Benchmark</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      {result && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <div className="text-xs text-neutral-400">Tiempo Promedio</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-sky-400 mt-1">
                {result.promedioMs.toFixed(4)} ms
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <div className="text-xs text-neutral-400">Tiempo Mínimo</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
                {result.minMs.toFixed(4)} ms
              </div>
            </div>
            <div className="p-4 rounded-xl bg-neutral-900/70 border border-neutral-800">
              <div className="text-xs text-neutral-400">Tiempo Máximo</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-pink-400 mt-1">
                {result.maxMs.toFixed(4)} ms
              </div>
            </div>
          </div>

          {/* Distribution Bars */}
          <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-2">
              <span>Distribución por Muestra ({result.algoritmo})</span>
              <div className="flex gap-2">
                <button
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'JSON Copiado' : 'Copiar JSON'}</span>
                </button>
                <button
                  onClick={handleDownloadCsv}
                  className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-emerald-300 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            {result.tiempos.map((t, idx) => {
              const pct = Math.max(4, Math.round((t / maxBar) * 100));
              return (
                <div key={idx} className="flex items-center gap-3 text-xs font-mono">
                  <span className="w-20 text-neutral-400">Muestra {idx + 1}</span>
                  <div className="flex-1 h-2.5 bg-neutral-950 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-20 text-right tabular-nums text-neutral-200">
                    {t.toFixed(3)} ms
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
