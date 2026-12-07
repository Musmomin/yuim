// Buxgalteriya: vakolatlar va hujjat oqimi.
// Ikki xil buxgalteriya hujjati bor:
//   • hisobot — ijrochi sherikning oylik hisoboti sverkasi (buxgalter_hisobot tekshiradi)
//   • tolov   — investorga foyda ulushi to'lovi (buxgalter_hisob tayyorlaydi va o'tkazadi)
// Ikkalasini ham bosh buxgalter tasdiqlaydi ("to'rt ko'z" tamoyili: tekshiruvchi va tasdiqlovchi — boshqa-boshqa odam).
import type { Application, MonthlyReport, Role } from '../data/types';
import type { Tone } from './labels';

export type AccType = 'hisobot' | 'tolov';
export type AccStatus = 'yangi' | 'tafovut' | 'tekshirildi' | 'qaytarildi' | 'tasdiqlandi' | 'otkazildi';

export interface AccRecord {
  status: AccStatus;
  by?: string;
  at?: string;
  comment?: string;
}

export interface AccRow {
  key: string;
  type: AccType;
  app: Application;
  report: MonthlyReport;
  profit: number;
  /** tolov uchun: investorga to'lanadigan summa */
  amount: number;
  rec: AccRecord;
}

export const ACCOUNTANTS: Role[] = ['bosh_buxgalter', 'buxgalter_hisob', 'buxgalter_hisobot'];
export const isAccountant = (role: Role | null): boolean => !!role && ACCOUNTANTS.includes(role);

/** Buxgalteriya bo'limini kim ko'radi (admin va ichki audit — faqat ko'rish uchun) */
export const ACC_VIEWERS: Role[] = [...ACCOUNTANTS, 'admin', 'audit'];

/** Rol qaysi turdagi hujjatlarni ko'ra oladi */
export function accTypesFor(role: Role | null): AccType[] {
  switch (role) {
    case 'bosh_buxgalter':
    case 'admin':
    case 'audit':
      return ['hisobot', 'tolov'];
    case 'buxgalter_hisob':
      return ['tolov'];
    case 'buxgalter_hisobot':
      return ['hisobot'];
    default:
      return [];
  }
}

/** Moliyalashtirish o'tkazmalari (investor hissasi) kimga ko'rinadi */
export const seesTransfers = (role: Role | null) => role === 'bosh_buxgalter' || role === 'buxgalter_hisob' || role === 'admin' || role === 'audit';
/** Buxgalteriya jurnali kimga ko'rinadi */
export const seesAccJournal = (role: Role | null) => role === 'bosh_buxgalter' || role === 'admin' || role === 'audit';

/** Hujjatning ijrochisi (tekshiruvchi) */
export const EXECUTOR: Record<AccType, Role> = { hisobot: 'buxgalter_hisobot', tolov: 'buxgalter_hisob' };

export const ACC_TYPE_LABEL: Record<AccType, string> = {
  hisobot: 'Oylik hisobot sverkasi',
  tolov: "Foyda ulushi to'lovi",
};

export const ACC_STATUS_LABEL: Record<AccStatus, string> = {
  yangi: 'Tekshirilmagan',
  tafovut: 'Tafovut aniqlandi',
  tekshirildi: 'Tasdiq kutilmoqda',
  qaytarildi: 'Qaytarildi',
  tasdiqlandi: 'Tasdiqlandi',
  otkazildi: "O'tkazildi",
};

/** Audit jurnali uchun amal matni */
export const ACC_ACTION_TEXT: Record<AccStatus, string> = {
  yangi: 'qayta ochildi',
  tafovut: 'tafovut aniqlandi',
  tekshirildi: 'tekshirildi, tasdiqqa yuborildi',
  qaytarildi: 'qayta ishlashga qaytarildi',
  tasdiqlandi: 'tasdiqlandi',
  otkazildi: "o'tkazildi",
};

export function accStatusLabel(type: AccType, s: AccStatus) {
  if (type === 'tolov' && s === 'yangi') return 'Tayyorlanmagan';
  if (type === 'tolov' && s === 'tasdiqlandi') return "To'lov kutilmoqda";
  return ACC_STATUS_LABEL[s];
}

export const ACC_STATUS_TONE: Record<AccStatus, Tone> = {
  yangi: 'slate',
  tafovut: 'red',
  tekshirildi: 'amber',
  qaytarildi: 'red',
  tasdiqlandi: 'green',
  otkazildi: 'blue',
};

export interface AccAction {
  to: AccStatus;
  label: string;
  /** Izoh majburiymi */
  needComment?: boolean;
  variant: 'primary' | 'secondary' | 'danger' | 'warning';
}

/** Rol shu hujjat ustida qanday amal bajara oladi. Hech narsa qila olmasa — bo'sh ro'yxat. */
export function accActions(role: Role | null, type: AccType, status: AccStatus): AccAction[] {
  if (!role) return [];
  if (role === EXECUTOR[type]) {
    if (status === 'yangi' || status === 'qaytarildi' || status === 'tafovut') {
      const send: AccAction = {
        to: 'tekshirildi',
        label: type === 'hisobot' ? 'Sverka mos — tasdiqqa yuborish' : "To'lov topshirig'ini tasdiqqa yuborish",
        variant: 'primary',
      };
      if (type === 'hisobot' && status !== 'tafovut') return [send, { to: 'tafovut', label: 'Tafovut bor', needComment: true, variant: 'warning' }];
      return [send];
    }
    if (type === 'tolov' && status === 'tasdiqlandi') return [{ to: 'otkazildi', label: "O'tkazildi deb belgilash", variant: 'primary' }];
    return [];
  }
  if (role === 'bosh_buxgalter' && status === 'tekshirildi') {
    return [
      { to: 'tasdiqlandi', label: 'Tasdiqlash', variant: 'primary' },
      { to: 'qaytarildi', label: 'Qaytarish', needComment: true, variant: 'danger' },
    ];
  }
  return [];
}

/** Audit jurnalidagi buxgalteriya yozuvlarining boshlanishi */
export const ACC_PREFIX = 'Buxgalteriya: ';

export const accKey = (type: AccType, appId: string, month: string) => `${type}:${appId}:${month}`;

const profitOf = (r: { revenue: number; expenses: number }) => r.revenue - r.expenses;

/** Barcha buxgalteriya hujjatlari: arizalardagi oylik hisobotlardan hisoblanadi, holati `acc` da saqlanadi */
export function accRows(apps: Application[], acc: Record<string, AccRecord>): AccRow[] {
  const out: AccRow[] = [];
  for (const app of apps) {
    if (!app.agreementNo) continue;
    for (const report of app.reports) {
      const profit = profitOf(report);
      const hKey = accKey('hisobot', app.id, report.month);
      const h = acc[hKey] ?? { status: 'yangi' };
      out.push({ key: hKey, type: 'hisobot', app, report, profit, amount: 0, rec: h });
      // To'lov faqat bosh buxgalter tasdiqlagan hisobot bo'yicha va faqat foyda bo'lsa hisoblanadi
      if (h.status === 'tasdiqlandi' && profit > 0) {
        const tKey = accKey('tolov', app.id, report.month);
        out.push({ key: tKey, type: 'tolov', app, report, profit, amount: Math.round((profit * app.investorShare) / 100), rec: acc[tKey] ?? { status: 'yangi' } });
      }
    }
  }
  return out.sort((a, b) => b.report.month.localeCompare(a.report.month) || a.app.company.localeCompare(b.app.company));
}

/** Rolga ko'rinadigan hujjatlar */
export const visibleRows = (role: Role | null, rows: AccRow[]) => {
  const types = accTypesFor(role);
  return rows.filter((r) => types.includes(r.type));
};

/** Roldan harakat talab qiladigan hujjatlar */
export const accTasksFor = (role: Role | null, rows: AccRow[]) => rows.filter((r) => accActions(role, r.type, r.rec.status).length > 0);

/** Boshlang'ich (test) holat: eski davrlar yopilgan, oxirgi oylar jarayonda */
export function seedAcc(apps: Application[]): Record<string, AccRecord> {
  const acc: Record<string, AccRecord> = {};
  const done = (by: string, month: string, day: number): AccRecord => ({ status: 'tasdiqlandi', by, at: nextMonth(month, day) });
  for (const a of apps) {
    if (!a.agreementNo) continue;
    const n = a.reports.length;
    a.reports.forEach((r, i) => {
      const finished = a.stage === 'yakunlandi';
      const hKey = accKey('hisobot', a.id, r.month);
      const tKey = accKey('tolov', a.id, r.month);
      const positive = profitOf(r) > 0;
      if (finished || i <= n - 3) {
        acc[hKey] = done('G. Abdullayeva', r.month, 15);
        if (!positive) return;
        if (finished || i <= n - 5) acc[tKey] = { status: 'otkazildi', by: 'M. Ergasheva', at: nextMonth(r.month, 25) };
        else if (i === n - 4) acc[tKey] = done('G. Abdullayeva', r.month, 20);
        else acc[tKey] = { status: 'tekshirildi', by: 'M. Ergasheva', at: nextMonth(r.month, 18) };
      } else if (i === n - 2) {
        acc[hKey] = { status: 'tekshirildi', by: 'J. Nazarov', at: nextMonth(r.month, 12), comment: "Bank ko'chirmasi bilan solishtirildi, mos." };
      }
      // i === n - 1: tekshirilmagan (yangi)
    });
  }
  return acc;
}

function nextMonth(month: string, day: number) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m, day, 11);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T11:00:00`;
}
