'use client';
import { useState } from 'react';
import { ArrowUp, ArrowDown, Eye, EyeOff, Save, ExternalLink, Palette } from 'lucide-react';

const BLOCKS = ['announcement','hero','trust','features','bundles','order_form','reviews','faq'] as const;
const TEMPLATES = [
  { id: 'fashion', name: 'Fashion', colors: ['#ec4899','#fdf2f8','#be185d'] },
  { id: 'electronics', name: 'Electronics', colors: ['#2563eb','#f0f9ff','#1e3a8a'] },
  { id: 'beauty', name: 'Beauty', colors: ['#d946ef','#fdf4ff','#a21caf'] },
  { id: 'home', name: 'Home', colors: ['#16a34a','#f0fdf4','#14532d'] },
  { id: 'luxury', name: 'Luxury', colors: ['#d4af37','#1a1a1a','#ffffff'] },
];

export default function PageBuilder({ settings, onChangeSettings, onSave, saving }: { settings: any; onChangeSettings: (patch: any) => void; onSave: () => Promise<void>; saving?: boolean }) {
  const blocks: { id: string; visible: boolean }[] = settings?.pageBlocks?.length ? settings.pageBlocks : BLOCKS.map(id => ({ id, visible: true }));
  const theme = settings?.themeConfig || {};
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  function updateBlocks(next: { id: string; visible: boolean }[]) {
    onChangeSettings({ pageBlocks: next });
  }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    updateBlocks(next);
  }
  function toggle(i: number) {
    const next = blocks.map((b, k) => k === i ? { ...b, visible: !b.visible } : b);
    updateBlocks(next);
  }
  function onDrop(i: number) {
    if (dragIdx === null || dragIdx === i) return;
    const next = [...blocks];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(i, 0, moved);
    updateBlocks(next);
    setDragIdx(null);
  }
  function applyTemplate(t: any) {
    onChangeSettings({ templateId: t.id, themeConfig: { ...theme, primaryColor: t.colors[0], bgColor: t.colors[1] } });
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-bold mb-2">قوالب المتجر (Niche Templates)</h3>
        <div className="grid grid-cols-5 gap-2">
          {TEMPLATES.map(t => (
            <button key={t.id} onClick={() => applyTemplate(t)} className={`border-2 rounded-xl p-2 text-xs ${settings?.templateId === t.id ? 'border-blue-600' : 'border-gray-200'}`}>
              <div className="flex gap-1 mb-1 justify-center">{t.colors.map(c => <span key={c} className="w-4 h-4 rounded-full border" style={{ background: c }} />)}</div>
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold mb-2">ترتيب الأقسام (Drag & Drop)</h3>
        <div className="space-y-1">
          {blocks.map((b, i) => (
            <div key={b.id} draggable onDragStart={() => setDragIdx(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => onDrop(i)}
              className={`flex items-center gap-2 p-2 border rounded-lg bg-white ${!b.visible ? 'opacity-40' : ''}`}>
              <span className="cursor-grab">⠿</span>
              <span className="flex-1 font-medium">{b.id}</span>
              <button onClick={() => move(i, -1)} className="p-1"><ArrowUp size={14} /></button>
              <button onClick={() => move(i, 1)} className="p-1"><ArrowDown size={14} /></button>
              <button onClick={() => toggle(i)} className="p-1">{b.visible ? <Eye size={14} /> : <EyeOff size={14} />}</button>
            </div>
          ))}
        </div>
      </div>

      <div className="border rounded-xl p-3 space-y-2">
        <h3 className="font-bold flex items-center gap-2"><Palette size={16} /> Theme Customizer</h3>
        <div className="flex items-center gap-2">
          <label className="text-sm">Primary</label>
          <input type="color" value={theme.primaryColor || settings?.primaryColor || '#2563eb'} onChange={(e) => onChangeSettings({ themeConfig: { ...theme, primaryColor: e.target.value } })} />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">Background</label>
          <input type="color" value={theme.bgColor || '#ffffff'} onChange={(e) => onChangeSettings({ themeConfig: { ...theme, bgColor: e.target.value } })} />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">Border Radius</label>
          <select value={theme.borderRadius || 'rounded-2xl'} onChange={(e) => onChangeSettings({ themeConfig: { ...theme, borderRadius: e.target.value } })} className="border rounded p-1">
            <option value="rounded-lg">rounded-lg</option>
            <option value="rounded-2xl">rounded-2xl</option>
            <option value="rounded-3xl">rounded-3xl</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">Button Style</label>
          <select value={theme.buttonStyle || 'solid'} onChange={(e) => onChangeSettings({ themeConfig: { ...theme, buttonStyle: e.target.value } })} className="border rounded p-1">
            <option value="solid">solid</option>
            <option value="gradient">gradient</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={onSave} disabled={saving} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 disabled:opacity-50">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Layout'}
        </button>
        <a href="/" target="_blank" className="bg-gray-200 px-4 py-2 rounded flex items-center gap-2"><ExternalLink size={16} /> Open Live Store</a>
      </div>

      <div className="border rounded-xl p-3 bg-gray-50">
        <h4 className="text-sm font-bold mb-2">Live mini-preview</h4>
        <div className="text-xs text-gray-600">{blocks.filter(b => b.visible).map(b => b.id).join(' → ')}</div>
      </div>
    </div>
  );
}
