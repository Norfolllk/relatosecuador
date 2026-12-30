import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { StudentProfile } from '../types/studio';

export type TeacherDailyTab =
  | 'hoy'
  | 'asistencia'
  | 'notas'
  | 'tareas'
  | 'observaciones'
  | 'planificacion'
  | 'comunicados'
  | 'salida'
  | 'respaldo';

type AttendanceStatus = 'Presente' | 'Atraso' | 'Falta' | 'Justificada';

interface DailyRecord {
  id: string;
  [key: string]: string;
}

interface TeacherDailyStore {
  asistencia?: Record<string, Record<string, AttendanceStatus>>;
  notas?: DailyRecord[];
  tareas?: DailyRecord[];
  observaciones?: DailyRecord[];
  planificacion?: DailyRecord[];
  comunicados?: DailyRecord[];
  salida?: DailyRecord[];
}

type FieldTuple = [key: string, label: string, kind: 'student' | 'text' | 'number' | 'date' | 'area' | string[]];

const MODULE_SCHEMAS: Record<
  Exclude<TeacherDailyTab, 'hoy' | 'asistencia' | 'respaldo'>,
  { title: string; subtitle: string; fields: FieldTuple[] }
> = {
  notas: {
    title: 'Calificaciones',
    subtitle: 'Registra tareas, lecciones, proyectos y exámenes sobre 10 puntos.',
    fields: [
      ['student', 'Estudiante', 'student'],
      ['actividad', 'Actividad', 'text'],
      ['tipo', 'Tipo', ['Tarea', 'Lección', 'Proyecto', 'Examen']],
      ['nota', 'Nota (0 a 10)', 'number'],
      ['fecha', 'Fecha', 'date'],
    ],
  },
  tareas: {
    title: 'Tareas',
    subtitle: 'Organiza asignaciones por unidad y controla su estado de revisión.',
    fields: [
      ['titulo', 'Tarea', 'text'],
      ['unidad', 'Unidad', ['U3', 'U4', 'U5', 'U6']],
      ['entrega', 'Fecha de entrega', 'date'],
      ['estado', 'Estado', ['Pendiente', 'En revisión', 'Calificada']],
      ['detalle', 'Indicaciones', 'area'],
    ],
  },
  observaciones: {
    title: 'Observaciones',
    subtitle: 'Documenta logros, dificultades, conducta y apoyos familiares.',
    fields: [
      ['student', 'Estudiante', 'student'],
      ['tipo', 'Tipo', ['Logro', 'Dificultad', 'Conducta', 'Apoyo familiar']],
      ['fecha', 'Fecha', 'date'],
      ['estado', 'Seguimiento', ['Abierto', 'Cerrado']],
      ['detalle', 'Observación', 'area'],
    ],
  },
  planificacion: {
    title: 'Planificación',
    subtitle: 'Lleva el registro de temas de clase, objetivos y recursos.',
    fields: [
      ['tema', 'Tema de clase', 'text'],
      ['fecha', 'Fecha', 'date'],
      ['estado', 'Estado', ['Planificada', 'Dictada', 'Reprogramada']],
      ['objetivo', 'Objetivo', 'area'],
      ['actividades', 'Actividades y recursos', 'area'],
    ],
  },
  comunicados: {
    title: 'Comunicados',
    subtitle: 'Prepara y controla mensajes para las familias del curso.',
    fields: [
      ['student', 'Familia de', 'student'],
      ['asunto', 'Asunto', 'text'],
      ['fecha', 'Fecha', 'date'],
      ['estado', 'Estado', ['Borrador', 'Enviado', 'Respondido']],
      ['mensaje', 'Mensaje', 'area'],
    ],
  },
  salida: {
    title: 'Ticket de salida',
    subtitle: 'Recoge al cierre de clase lo aprendido y las dudas de cada estudiante.',
    fields: [
      ['student', 'Estudiante', 'student'],
      ['fecha', 'Fecha', 'date'],
      ['comprension', 'Comprensión', ['Entendí bien', 'Tengo dudas', 'No entendí']],
      ['aprendi', 'Hoy aprendí', 'area'],
      ['duda', 'Mi duda', 'area'],
    ],
  },
};

const STORAGE_KEY = 'relatos-docente';
const ATTENDANCE_STATES: AttendanceStatus[] = ['Presente', 'Atraso', 'Falta', 'Justificada'];

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function loadStore(): TeacherDailyStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function downloadBlobFile(filename: string, content: string, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob(['\ufeff' + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function toCsv(rows: string[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const safe = /^[=+\-@]/.test(cell) ? `'${cell}` : cell;
          return `"${safe.replace(/"/g, '""')}"`;
        })
        .join(';')
    )
    .join('\n');
}

interface ProgressBarCardProps {
  title: string;
  items: { label: string; pct: number; valueText: string }[];
  emptyText?: string;
}

const ProgressBarCard: React.FC<ProgressBarCardProps> = ({ title, items, emptyText }) => (
  <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
    <h3 className="font-bold text-sm text-stone-900">{title}</h3>
    {items.length === 0 ? (
      <p className="text-xs text-stone-500">{emptyText ?? 'Sin datos todavía.'}</p>
    ) : (
      <div className="space-y-2.5">
        {items.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-stone-700 truncate">{item.label}</span>
              <span className="font-semibold text-stone-900 font-mono tabular-nums shrink-0">
                {item.valueText}
              </span>
            </div>
            <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full transition-all"
                style={{ width: `${Math.max(0, Math.min(100, item.pct))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

interface TeacherDailyToolsProps {
  students: StudentProfile[];
  tab: TeacherDailyTab;
}

export const TeacherDailyTools: React.FC<TeacherDailyToolsProps> = ({ students, tab }) => {
  const [store, setStore] = useState<TeacherDailyStore>(() => loadStore());
  const [selectedDate, setSelectedDate] = useState<string>(() => todayIso());
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      setNotice('No se pudieron guardar los datos en este navegador.');
    }
  }, [store]);

  useEffect(() => {
    setDraft({});
    setSearch('');
  }, [tab]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(id);
  }, [notice]);

  const getList = (key: keyof typeof MODULE_SCHEMAS): DailyRecord[] => store[key] ?? [];
  const studentName = (id: string) => students.find((s) => s.id === id)?.name ?? '—';

  const dayAttendance = store.asistencia?.[selectedDate] ?? {};
  const setAttendance = (studentId: string, status: AttendanceStatus) => {
    setStore((prev) => ({
      ...prev,
      asistencia: {
        ...prev.asistencia,
        [selectedDate]: {
          ...(prev.asistencia?.[selectedDate] ?? {}),
          [studentId]: status,
        },
      },
    }));
  };

  const allAttendanceEntries = Object.values(store.asistencia ?? {}).flatMap((day) =>
    Object.entries(day)
  );
  const gradesList = getList('notas');
  const avgGrade = (rows: DailyRecord[]): number | null => {
    const nums = rows.map((r) => Number(r.nota)).filter((n) => !Number.isNaN(n));
    return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
  };

  const schema =
    tab !== 'hoy' && tab !== 'asistencia' && tab !== 'respaldo' ? MODULE_SCHEMAS[tab] : null;

  const formatFieldValue = (field: FieldTuple, row: DailyRecord): string =>
    field[2] === 'student' ? studentName(row[field[0]]) : row[field[0]] || '—';

  const filteredRows =
    schema && tab !== 'hoy' && tab !== 'asistencia' && tab !== 'respaldo'
      ? getList(tab).filter((row) =>
          schema.fields
            .map((f) => formatFieldValue(f, row))
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        )
      : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schema || tab === 'hoy' || tab === 'asistencia' || tab === 'respaldo') return;
    const entry: DailyRecord = {
      ...draft,
      id: draft.id || `rec-${Date.now()}`,
    };
    schema.fields.forEach(([key, , kind]) => {
      if (!entry[key]) {
        if (kind === 'date') entry[key] = todayIso();
        else if (kind === 'student') entry[key] = students[0]?.id ?? '';
        else if (Array.isArray(kind)) entry[key] = kind[0];
      }
    });
    setStore((prev) => {
      const current = prev[tab] ?? [];
      return {
        ...prev,
        [tab]: draft.id
          ? current.map((r) => (r.id === entry.id ? entry : r))
          : [entry, ...current],
      };
    });
    setDraft({});
    setNotice(`${schema.title}: registro ${draft.id ? 'modificado' : 'añadido'}.`);
  };

  const handleDelete = (key: keyof typeof MODULE_SCHEMAS, id: string) => {
    setStore((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).filter((r) => r.id !== id),
    }));
    if (draft.id === id) setDraft({});
    setNotice('Registro eliminado.');
  };

  const handleImportJson = async (file?: File) => {
    if (!file) return;
    try {
      const raw = (await file.text()).replace(/^\ufeff/, '');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
      for (const k of Object.keys(MODULE_SCHEMAS)) {
        if (parsed[k] !== undefined && !Array.isArray(parsed[k])) {
          throw new Error('invalid');
        }
      }
      setStore(parsed as TeacherDailyStore);
      setNotice('Respaldo docente restaurado correctamente.');
    } catch {
      setNotice('El archivo seleccionado no es un respaldo válido.');
    }
  };

  const todayPresentCount = Object.values(store.asistencia?.[todayIso()] ?? {}).filter(
    (s) => s === 'Presente' || s === 'Atraso'
  ).length;
  const selectedPresentCount = Object.values(dayAttendance).filter(
    (s) => s === 'Presente' || s === 'Atraso'
  ).length;
  const tickets = getList('salida');

  return (
    <div className="space-y-5">
      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-950"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {tab === 'hoy' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Presentes hoy</div>
              <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
                {todayPresentCount}/{students.length}
              </div>
              <div className="text-[11px] text-stone-500">{todayIso()}</div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Tareas pendientes</div>
              <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
                {getList('tareas').filter((t) => t.estado !== 'Calificada').length}
              </div>
              <div className="text-[11px] text-stone-500">
                De {getList('tareas').length} registradas
              </div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Seguimientos abiertos</div>
              <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
                {getList('observaciones').filter((o) => o.estado === 'Abierto').length}
              </div>
              <div className="text-[11px] text-stone-500">Observaciones activas</div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="text-xs text-stone-500">Promedio del curso</div>
              <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
                {avgGrade(gradesList)?.toFixed(2) ?? '—'}
              </div>
              <div className="text-[11px] text-stone-500">
                {gradesList.length} calificaciones
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <ProgressBarCard
              title="Promedio por estudiante"
              items={students.map((st) => {
                const avg = avgGrade(gradesList.filter((g) => g.student === st.id));
                return {
                  label: st.name,
                  pct: (avg ?? 0) * 10,
                  valueText: avg !== null ? avg.toFixed(2) : 'Sin notas',
                };
              })}
            />
            <ProgressBarCard
              title="Asistencia acumulada"
              items={students.map((st) => {
                const entries = allAttendanceEntries.filter(([id]) => id === st.id);
                const pct = entries.length
                  ? Math.round(
                      (entries.filter(([, status]) => status === 'Presente' || status === 'Atraso')
                        .length *
                        100) /
                        entries.length
                    )
                  : 0;
                return {
                  label: st.name,
                  pct,
                  valueText: entries.length ? `${pct}%` : 'Sin registro',
                };
              })}
            />
            <ProgressBarCard
              title="Comprensión (ticket de salida)"
              items={(['Entendí bien', 'Tengo dudas', 'No entendí'] as const).map((label) => {
                const count = tickets.filter((t) => t.comprension === label).length;
                return {
                  label,
                  pct: (count * 100) / Math.max(1, tickets.length),
                  valueText: String(count),
                };
              })}
            />
          </div>
        </div>
      )}

      {tab === 'asistencia' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-stone-900 flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-amber-800" />
                <span>Registro diario de asistencia</span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {selectedPresentCount}/{students.length} presentes o con atraso en {selectedDate}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Fecha"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 text-xs border border-stone-200 rounded-lg bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  students.forEach((st) => setAttendance(st.id, 'Presente'));
                  setNotice('Todos los estudiantes marcados como presentes.');
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-amber-700 cursor-pointer"
              >
                Todos presentes
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadBlobFile(
                    `asistencia-${selectedDate}.csv`,
                    toCsv([
                      ['Estudiante', 'Fecha', 'Estado'],
                      ...students.map((st) => [st.name, selectedDate, dayAttendance[st.id] ?? '']),
                    ])
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-amber-700 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-stone-100">
            {students.map((st) => (
              <div
                key={st.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-stone-900">{st.name}</div>
                  <div className="text-[11px] text-stone-500">{st.parallel}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ATTENDANCE_STATES.map((status) => {
                    const active = dayAttendance[st.id] === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAttendance(st.id, status)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-amber-700 border-amber-700 text-white'
                            : 'bg-white border-stone-200 text-stone-700 hover:border-amber-600'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {schema && tab !== 'hoy' && tab !== 'asistencia' && tab !== 'respaldo' && (
        <div className="space-y-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4"
          >
            <div>
              <h3 className="font-bold text-stone-900">{schema.title}</h3>
              <p className="text-xs text-stone-500 mt-0.5">{schema.subtitle}</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {schema.fields.map(([key, label, kind]) => {
                const value = draft[key] ?? '';
                const baseCls =
                  'w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-white text-stone-900 focus:outline-none focus:border-amber-700';
                return (
                  <label
                    key={key}
                    className={`text-xs font-semibold text-stone-700 space-y-1 ${
                      kind === 'area' ? 'sm:col-span-2 lg:col-span-3' : ''
                    }`}
                  >
                    <span>{label}</span>
                    {kind === 'student' ? (
                      <select
                        value={value || students[0]?.id || ''}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                        className={baseCls}
                      >
                        {students.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name}
                          </option>
                        ))}
                      </select>
                    ) : Array.isArray(kind) ? (
                      <select
                        value={value || kind[0]}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                        className={baseCls}
                      >
                        {kind.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : kind === 'area' ? (
                      <textarea
                        rows={2}
                        value={value}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                        className={baseCls}
                      />
                    ) : (
                      <input
                        type={kind}
                        value={value}
                        required={kind !== 'date'}
                        min={kind === 'number' ? 0 : undefined}
                        max={kind === 'number' ? 10 : undefined}
                        step={kind === 'number' ? 0.01 : undefined}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                        className={baseCls}
                      />
                    )}
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{draft.id ? 'Guardar cambios' : 'Añadir'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDraft({})}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-stone-400 cursor-pointer"
              >
                {draft.id ? 'Cancelar' : 'Limpiar'}
              </button>
            </div>
          </form>

          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  placeholder="Buscar registros..."
                  aria-label="Buscar"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadBlobFile(
                    `${tab}-${todayIso()}.csv`,
                    toCsv([
                      schema.fields.map((f) => f[1]),
                      ...filteredRows.map((row) =>
                        schema.fields.map((f) => formatFieldValue(f, row))
                      ),
                    ])
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:border-amber-700 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
            </div>

            {filteredRows.length === 0 ? (
              <p className="text-xs text-stone-500 py-4">
                No hay registros. Usa el formulario para añadir el primero.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500">
                      {schema.fields.map((field) => (
                        <th key={field[0]} className="p-2.5 font-semibold whitespace-nowrap">
                          {field[1]}
                        </th>
                      ))}
                      <th className="p-2.5 font-semibold text-right whitespace-nowrap">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredRows.map((row) => (
                      <tr key={row.id} className="align-top hover:bg-stone-50/70">
                        {schema.fields.map((field) => (
                          <td key={field[0]} className="p-2.5 text-stone-800">
                            {formatFieldValue(field, row)}
                          </td>
                        ))}
                        <td className="p-2.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDraft(row)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-700 cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Modificar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(tab, row.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-red-700 hover:border-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'respaldo' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 max-w-2xl">
          <div>
            <h3 className="font-bold text-stone-900">Respaldo del cuaderno docente</h3>
            <p className="text-xs text-stone-600 mt-1">
              La asistencia, calificaciones, tareas, observaciones, planificación, comunicados y
              tickets de salida se guardan en este navegador. Descarga una copia JSON para
              conservarla o moverla a otro equipo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                downloadBlobFile(
                  `respaldo-docente-${todayIso()}.json`,
                  JSON.stringify(store, null, 2),
                  'application/json'
                );
                setNotice('Respaldo docente descargado.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar respaldo</span>
            </button>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Restaurar respaldo</span>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  handleImportJson(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
