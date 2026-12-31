import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Copy, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const iso = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

const SYNC_EVERY = 15 * 60 * 1000;

const CalendarManager = () => {
  const now = new Date();
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  const minDay = iso(now.getFullYear(), now.getMonth(), now.getDate() - 15); // modificabili fino a 15 giorni fa
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [blocks, setBlocks] = useState(new Set());
  const [settings, setSettings] = useState(null);
  const [external, setExternal] = useState({});
  const [syncing, setSyncing] = useState(false);
  const [range, setRange] = useState({ from: '', to: '' });

  const [selected, setSelected] = useState([]);
  const [anchor, setAnchor] = useState(null);

  const daysBetween = (from, to) => {
    const days = [];
    const d = new Date(`${from}T00:00:00Z`);
    while (days.length < 370 && d.toISOString().slice(0, 10) <= to) {
      days.push(d.toISOString().slice(0, 10));
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return days;
  };

  // Clic: sceglie un giorno. Ctrl (o Cmd / Maiusc) + clic: tutti i giorni dal primo scelto a questo
  const selectDay = (event, day) => {
    if ((event.ctrlKey || event.metaKey || event.shiftKey) && anchor) {
      const [from, to] = anchor < day ? [anchor, day] : [day, anchor];
      setSelected(daysBetween(from, to));
      return;
    }
    const same = selected.length === 1 && selected[0] === day;
    setSelected(same ? [] : [day]);
    setAnchor(same ? null : day);
  };

  const clearSelection = () => { setSelected([]); setAnchor(null); };

  const [lastSync, setLastSync] = useState(null);

  const sync = async () => {
    setSyncing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch('/api/calendar-import', {
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      if (!response.ok) throw new Error(`Risposta ${response.status}`);
      const result = await response.json();
      // Se un portale non risponde, restano le sue ultime date lette: non devono risultare libere
      setExternal(previous => {
        Object.keys(result).forEach(name => {
          if (result[name].error) result[name] = { ...result[name], days: previous[name]?.days };
        });
        return result;
      });
      if (!Object.values(result).some(r => r.error)) setLastSync(new Date());
    } catch (error) {
      alert('❌ Sincronizzazione non riuscita: ' + error.message);
    }
    setSyncing(false);
  };

  useEffect(() => {
    const load = async () => {
      const [b, s] = await Promise.all([
        supabase.from('calendar_blocks').select('day').gte('day', iso(now.getFullYear(), now.getMonth() - 3, 1)),
        supabase.from('calendar_settings').select('*').maybeSingle(),
      ]);
      if (b.error || s.error || !s.data) {
        alert('❌ Calendario non disponibile: hai eseguito calendario.sql su Supabase?');
        return;
      }
      setBlocks(new Set(b.data.map(r => r.day)));
      setSettings(s.data);
      sync();
    };
    load();
  }, []);

  // Aggiornamento automatico ogni 15 minuti
  const ready = Boolean(settings);
  useEffect(() => {
    if (!ready) return undefined;
    const timer = setInterval(sync, SYNC_EVERY);
    return () => clearInterval(timer);
  }, [ready]);

  const setDays = async (requested, block) => {
    const days = requested.filter(day => day >= minDay);
    if (!days.length) return alert('❌ Puoi modificare solo gli ultimi 15 giorni e le date future');
    const { error } = block
      ? await supabase.from('calendar_blocks').upsert(days.map(day => ({ day })))
      : await supabase.from('calendar_blocks').delete().in('day', days);
    if (error) return alert('❌ Errore: ' + error.message);
    clearSelection();
    setBlocks(prev => {
      const copy = new Set(prev);
      days.forEach(day => (block ? copy.add(day) : copy.delete(day)));
      return copy;
    });
  };

  const applyRange = (block) => {
    if (!range.from || !range.to || range.to < range.from) return alert('❌ Controlla le date');
    setDays(daysBetween(range.from, range.to), block);
  };

  const saveLinks = async () => {
    const { error } = await supabase.from('calendar_settings').update({
      airbnb_ical_url: settings.airbnb_ical_url?.trim() || null,
      booking_ical_url: settings.booking_ical_url?.trim() || null,
    }).eq('id', 1);
    if (error) return alert('❌ Errore: ' + error.message);
    alert('✅ Link salvati');
    sync();
  };

  if (!settings) return <p className="text-gray-500 py-10 text-center">Caricamento...</p>;

  const show = (day) => day.split('-').reverse().join('/');
  // 20 mesi: i 3 passati, quello in corso e i 16 successivi
  const months = Array.from({ length: 20 }, (_, i) => new Date(Date.UTC(now.getFullYear(), now.getMonth() + i - 3, 1)));
  const selectMonth = () => {
    const days = daysBetween(iso(month.y, month.m, 1), iso(month.y, month.m + 1, 0)).filter(day => day >= minDay);
    setSelected(days);
    setAnchor(days[0] || null);
  };
  // Notti occupate su entrambi i portali, da oggi in avanti
  const conflicts = (external.airbnb?.days || [])
    .filter(day => day >= today && external.booking?.days?.includes(day))
    .sort();
  const offset = (new Date(Date.UTC(month.y, month.m, 1)).getUTCDay() + 6) % 7; // si parte da lunedì
  const length = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  // Resoconto del mese mostrato: ogni notte è contata una sola volta
  const summary = { free: 0, airbnb: 0, booking: 0, both: 0, mine: 0 };
  for (let i = 1; i <= length; i++) {
    const day = iso(month.y, month.m, i);
    const a = external.airbnb?.days?.includes(day);
    const b = external.booking?.days?.includes(day);
    summary[a && b ? 'both' : a ? 'airbnb' : b ? 'booking' : blocks.has(day) ? 'mine' : 'free'] += 1;
  }
  const busy = length - summary.free;
  const sources = [
    ['airbnb', 'Airbnb', 'bg-rose-500'], ['booking', 'Booking', 'bg-blue-600'],
    ['both', 'Airbnb + Booking', 'bg-purple-700'], ['mine', 'Bloccati da te', 'bg-gray-700'],
  ].filter(([key]) => summary[key] > 0);
  const exportUrl = `${window.location.origin}/calendario/${settings.export_token}.ics`;
  const move = (step) => {
    const d = new Date(Date.UTC(month.y, month.m + step, 1));
    setMonth({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };
  const title = new Date(Date.UTC(month.y, month.m, 1))
    .toLocaleDateString('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const input = 'px-3 py-2 border border-gray-300 rounded-lg';

  return (
    <div className="space-y-6">
      <div className="max-w-3xl mx-auto">
        {conflicts.length > 0 && (
          <div role="alert" className="mb-4 p-3 bg-purple-50 border-2 border-purple-700 rounded-lg text-purple-900">
            <p className="font-bold">⚠️ Da verificare: {conflicts.length === 1 ? '1 notte occupata' : `${conflicts.length} notti occupate`} sia su Airbnb sia su Booking</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {conflicts.map(day => (
                <button key={day} type="button" onClick={() => setMonth({ y: Number(day.slice(0, 4)), m: Number(day.slice(5, 7)) - 1 })}
                  className="px-2 py-1 bg-purple-700 text-white rounded text-sm">{day.split('-').reverse().join('/')}</button>
              ))}
            </div>
          </div>
        )}
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-1 mb-4">
          {months.map(d => {
            const active = d.getUTCFullYear() === month.y && d.getUTCMonth() === month.m;
            return (
              <button key={d.toISOString()} type="button" onClick={() => setMonth({ y: d.getUTCFullYear(), m: d.getUTCMonth() })}
                className={`px-1 py-1.5 whitespace-nowrap rounded-lg text-sm capitalize ${active ? 'bg-amber-700 text-white' : iso(d.getUTCFullYear(), d.getUTCMonth() + 1, 0) < minDay ? 'bg-gray-50 text-gray-400 hover:bg-gray-100' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                {d.toLocaleDateString('it-IT', { month: 'short', year: '2-digit', timeZone: 'UTC' })}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between mb-3">
          <button type="button" onClick={() => move(-1)} aria-label="Mese precedente" className="p-2 border rounded-lg"><ChevronLeft size={18} /></button>
          <h3 className="text-lg font-semibold capitalize">{title}</h3>
          <button type="button" onClick={() => move(1)} aria-label="Mese successivo" className="p-2 border rounded-lg"><ChevronRight size={18} /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-base select-none">
          {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(d => <div key={d} className="text-gray-500 py-1">{d}</div>)}
          {Array.from({ length: offset }, (_, i) => <div key={'v' + i} />)}
          {Array.from({ length }, (_, i) => {
            const day = iso(month.y, month.m, i + 1);
            const airbnb = external.airbnb?.days?.includes(day);
            const booking = external.booking?.days?.includes(day);
            const mine = blocks.has(day);
            const color = day < minDay ? (mine || airbnb || booking ? 'bg-gray-400 text-white' : 'bg-gray-100 text-gray-400') : airbnb && booking ? 'bg-purple-700 text-white animate-pulse' : airbnb ? 'bg-rose-500 text-white' : booking ? 'bg-blue-600 text-white'
              : mine ? 'bg-gray-700 text-white' : 'bg-green-50 text-gray-800 hover:bg-green-100';
            return (
              <button key={day} type="button" disabled={day < minDay} onClick={e => selectDay(e, day)} aria-pressed={selected.includes(day)}
                className={`h-14 md:h-20 rounded-lg md:text-lg font-medium ${color} ${selected.includes(day) ? 'ring-4 ring-inset ring-amber-400' : ''} disabled:cursor-not-allowed`}>
                {i + 1}
                {(airbnb || booking) && <span className="block text-xs leading-none mt-1">{airbnb && booking ? 'A+B' : airbnb ? 'Airbnb' : 'Booking'}{mine ? ' •' : ''}</span>}
              </button>
            );
          })}
        </div>
        <div className="mt-4 p-4 border rounded-lg bg-gray-50">
          <p className="font-semibold"><span className="capitalize">{title}</span>: {length} giorni ({summary.free} liberi e {busy} occupati)</p>
          {sources.length > 0 && (
            <ul className="mt-2 space-y-1">
              {sources.map(([key, label, dot]) => (
                <li key={key} className="flex items-center gap-2"><span className={`w-3 h-3 rounded-full ${dot}`} />{label}: {summary[key]}</li>
              ))}
            </ul>
          )}
          {Object.values(external).some(r => r.error) && <p className="mt-2 text-sm text-red-600">Un portale non è stato letto: il conteggio potrebbe essere incompleto.</p>}
        </div>
        <div className="text-center mt-3">
          <button type="button" onClick={selectMonth} disabled={iso(month.y, month.m + 1, 0) < minDay} className="disabled:opacity-40 px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">Seleziona tutto il mese</button>
        </div>
        {selected.length > 0 && (
          <div className="sticky bottom-2 mt-3 flex flex-wrap items-center gap-2 p-3 bg-amber-50 border border-amber-300 rounded-lg shadow">
            <span className="flex-1 font-medium">
              {selected.length === 1
                ? `Selezionato: ${show(selected[0])}`
                : `${selected.length} notti: dal ${show(selected[0])} al ${show(selected[selected.length - 1])}`}
            </span>
            <button type="button" onClick={() => setDays(selected, true)} className="px-4 py-2 bg-gray-700 text-white rounded-lg">Conferma blocco</button>
            <button type="button" onClick={() => setDays(selected, false)} className="px-4 py-2 bg-white border rounded-lg">Libera</button>
            <button type="button" onClick={clearSelection} className="px-4 py-2 text-gray-600">Annulla</button>
          </div>
        )}
        <p className="text-sm text-gray-600 mt-3">Clicca un giorno e conferma. Per più giorni di fila clicca il primo, poi Ctrl + clic sull'ultimo. Verde: libero · grigio: bloccato da te · rosso: Airbnb · blu: Booking · viola lampeggiante: entrambi, da verificare. Ogni giorno indica la notte.</p>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">Dal<br /><input type="date" min={minDay} value={range.from} onChange={e => setRange({ ...range, from: e.target.value })} className={input} /></label>
        <label className="text-sm">All'ultima notte<br /><input type="date" min={minDay} value={range.to} onChange={e => setRange({ ...range, to: e.target.value })} className={input} /></label>
        <button type="button" onClick={() => applyRange(true)} className="px-4 py-2 bg-gray-700 text-white rounded-lg">Blocca</button>
        <button type="button" onClick={() => applyRange(false)} className="px-4 py-2 border rounded-lg">Libera</button>
      </div>

      <div className="space-y-3 border-t pt-4">
        <h3 className="font-semibold">Importa da Airbnb e Booking</h3>
        {[['airbnb', 'Link calendario Airbnb (.ics)'], ['booking', 'Link calendario Booking (.ics)']].map(([name, label]) => (
          <label key={name} className="block text-sm">{label}
            <input type="url" value={settings[`${name}_ical_url`] || ''} onChange={e => setSettings({ ...settings, [`${name}_ical_url`]: e.target.value })} className={`${input} w-full`} />
            {external[name]?.error && <span className="text-red-600">Non letto: {external[name].error}</span>}
          </label>
        ))}
        <div className="flex gap-2">
          <button type="button" onClick={saveLinks} className="px-4 py-2 bg-teal-600 text-white rounded-lg flex items-center gap-2"><Save size={16} />Salva link</button>
          <button type="button" onClick={sync} disabled={syncing} className="px-4 py-2 border rounded-lg flex items-center gap-2 disabled:opacity-50"><RefreshCw size={16} />{syncing ? 'Sincronizzo...' : 'Sincronizza'}</button>
        </div>
        <p className="text-sm text-gray-600">
          {lastSync
            ? `Ultima sincronizzazione alle ${lastSync.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })} del ${lastSync.toLocaleDateString('it-IT', { timeZone: 'Europe/Rome' })}`
            : 'Non ancora sincronizzato'}
          {Object.values(external).some(r => r.error) && <span className="text-red-600"> · ultimo tentativo non riuscito</span>}
          . Aggiornamento automatico ogni 15 minuti con il calendario aperto.
        </p>
      </div>

      <div className="space-y-2 border-t pt-4">
        <h3 className="font-semibold">Esporta verso Airbnb e Booking</h3>
        <p className="text-sm text-gray-600">Incolla questo link in entrambi i portali. Contiene solo i giorni bloccati da te. Non condividerlo.</p>
        <div className="flex gap-2">
          <input readOnly value={exportUrl} className={`${input} flex-1 text-sm`} />
          <button type="button" onClick={() => navigator.clipboard.writeText(exportUrl).then(() => alert('✅ Link copiato'))} className="px-4 py-2 border rounded-lg" aria-label="Copia link"><Copy size={16} /></button>
        </div>
      </div>
    </div>
  );
};

export default CalendarManager;
