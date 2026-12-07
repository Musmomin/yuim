import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Banknote, CheckCircle2, ClipboardCheck, FileSpreadsheet, Hourglass, ShieldCheck, TriangleAlert } from 'lucide-react';
import { Badge, Button, Card, CardHeader, Empty, inputCls, PageHeader, Stat } from '../components/ui';
import { ROLES } from '../data/mock';
import type { Role } from '../data/types';
import { date, dateTime, monthLabel, shortMoney } from '../lib/format';
import { ROLE_TONE } from '../lib/labels';
import {
  ACC_PREFIX,
  ACC_STATUS_TONE,
  ACC_TYPE_LABEL,
  accActions,
  accRows,
  accStatusLabel,
  accTasksFor,
  accTypesFor,
  isAccountant,
  seesAccJournal,
  seesTransfers,
  visibleRows,
  type AccAction,
  type AccRow,
} from '../lib/accounting';
import { useStore } from '../store';

/** Har bir rolning buxgalteriyadagi vakolati — sahifa tepasida ko'rsatiladi */
const SCOPE: Partial<Record<Role, { title: string; can: string[]; cannot: string[] }>> = {
  bosh_buxgalter: {
    title: 'Bosh buxgalter',
    can: [
      "Oylik hisobot sverkalarini va foyda ulushi to'lovlarini tasdiqlaydi yoki qaytaradi",
      "Barcha buxgalteriya hujjatlari, moliyalashtirish o'tkazmalari va buxgalteriya jurnalini ko'radi",
      'Shartnomalar, monitoring, foyda taqsimoti va investorlar reyestrini ko\'radi',
    ],
    cannot: ["Hujjatni o'zi tekshirib, o'zi tasdiqlay olmaydi — tekshiruvni yordamchi buxgalter bajaradi (to'rt ko'z tamoyili)", "Arizalar va qo'mita qarorlari bilan ishlamaydi"],
  },
  buxgalter_hisob: {
    title: 'Buxgalter (hisob-kitoblar)',
    can: [
      "Tasdiqlangan hisobotlar bo'yicha investorga foyda ulushi to'lov topshirig'ini tayyorlaydi",
      "Bosh buxgalter tasdiqlagan to'lovni «o'tkazildi» deb belgilaydi",
      "Moliyalashtirish o'tkazmalari, shartnomalar, foyda taqsimoti va investorlarni ko'radi",
    ],
    cannot: ['Oylik hisobot sverkasi va monitoring — boshqa buxgalter vakolatida', "To'lovni o'zi tasdiqlay olmaydi"],
  },
  buxgalter_hisobot: {
    title: 'Buxgalter (hisobotlar sverkasi)',
    can: [
      "Ijrochi sheriklarning oylik hisobotlarini bank ko'chirmasi va birlamchi hujjatlar bilan solishtiradi",
      'Sverka mos bo\'lsa — bosh buxgalterga yuboradi, tafovut bo\'lsa — izoh bilan belgilaydi',
      "Shartnomalar va monitoringni ko'radi",
    ],
    cannot: ["Investorlarga to'lovlar va investorlar reyestri — boshqa buxgalter vakolatida", "Hisobotni o'zi tasdiqlay olmaydi"],
  },
};

type Tab = 'vazifa' | 'hisobot' | 'tolov' | 'otkazma' | 'jurnal';

export default function Accounting() {
  const { role, apps, acc, audit } = useStore();
  const [params, setParams] = useSearchParams();
  const rows = useMemo(() => accRows(apps, acc), [apps, acc]);
  const mine = visibleRows(role, rows);
  const tasks = accTasksFor(role, rows);
  const types = accTypesFor(role);

  const tabs: { id: Tab; label: string; n?: number }[] = [
    ...(isAccountant(role) ? [{ id: 'vazifa' as Tab, label: 'Mening vazifalarim', n: tasks.length }] : []),
    ...(types.includes('hisobot') ? [{ id: 'hisobot' as Tab, label: 'Oylik hisobotlar sverkasi' }] : []),
    ...(types.includes('tolov') ? [{ id: 'tolov' as Tab, label: "Foyda ulushi to'lovlari" }] : []),
    ...(seesTransfers(role) ? [{ id: 'otkazma' as Tab, label: "Moliyalashtirish o'tkazmalari" }] : []),
    ...(seesAccJournal(role) ? [{ id: 'jurnal' as Tab, label: 'Buxgalteriya jurnali' }] : []),
  ];
  const asked = params.get('bolim') as Tab | null;
  const tab: Tab = tabs.find((t) => t.id === asked)?.id ?? tabs[0]?.id ?? 'hisobot';

  const awaitingChief = mine.filter((r) => r.rec.status === 'tekshirildi').length;
  const issues = mine.filter((r) => r.rec.status === 'tafovut' || r.rec.status === 'qaytarildi').length;
  const toPay = mine.filter((r) => r.type === 'tolov' && r.rec.status !== 'otkazildi').reduce((s, r) => s + r.amount, 0);
  const paid = mine.filter((r) => r.type === 'tolov' && r.rec.status === 'otkazildi').reduce((s, r) => s + r.amount, 0);
  const scope = role ? SCOPE[role] : undefined;

  return (
    <>
      <PageHeader title="Buxgalteriya" subtitle={isAccountant(role) ? 'Vakolatingiz doirasidagi buxgalteriya hujjatlari' : "Buxgalteriya hujjatlari — faqat ko'rish rejimi"} />

      {scope && (
        <Card className="mb-6 p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-emerald-700" />
            <h3 className="font-semibold text-slate-900">Vakolatingiz: {scope.title}</h3>
          </div>
          <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
            <ul className="space-y-1.5">
              {scope.can.map((c) => (
                <li key={c} className="flex gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" /> {c}
                </li>
              ))}
            </ul>
            <ul className="space-y-1.5">
              {scope.cannot.map((c) => (
                <li key={c} className="flex gap-2 text-slate-500">
                  <TriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-500" /> {c}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Mening vazifalarim" value={tasks.length} hint={isAccountant(role) ? 'Sizdan harakat kutilmoqda' : "Ko'rish rejimida vazifa yo'q"} icon={<ClipboardCheck size={18} />} />
        <Stat label="Bosh buxgalter tasdig'ida" value={awaitingChief} hint="Tekshirilgan, tasdiq kutilmoqda" icon={<Hourglass size={18} />} />
        <Stat label="Tafovut / qaytarilgan" value={issues} hint="Qayta ishlash kerak" icon={<TriangleAlert size={18} />} />
        {types.includes('tolov') ? (
          <Stat label="To'lanishi kerak" value={shortMoney(toPay)} hint={`O'tkazilgan: ${shortMoney(paid)}`} icon={<Banknote size={18} />} />
        ) : (
          <Stat label="Hisobotlar" value={mine.length} hint="Ko'rinadigan sverkalar soni" icon={<FileSpreadsheet size={18} />} />
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setParams({ bolim: t.id }, { replace: true })}
            className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-2 text-sm ${tab === t.id ? 'border-emerald-600 font-semibold text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            {t.label}
            {t.n !== undefined && t.n > 0 && <span className="rounded-full bg-amber-400 px-2 text-xs font-semibold text-slate-900">{t.n}</span>}
          </button>
        ))}
      </div>

      <Card className="mt-4">
        {tab === 'vazifa' && <AccTable rows={tasks} showType empty="Hozircha sizdan harakat talab qilinmaydi" />}
        {tab === 'hisobot' && <AccTable rows={mine.filter((r) => r.type === 'hisobot')} empty="Oylik hisobotlar yo'q" />}
        {tab === 'tolov' && <AccTable rows={mine.filter((r) => r.type === 'tolov')} empty="To'lovlar yo'q" />}
        {tab === 'otkazma' && <Transfers />}
        {tab === 'jurnal' && <Journal entries={audit.filter((e) => e.action.startsWith(ACC_PREFIX))} />}
      </Card>
    </>
  );
}

export function AccTable({ rows, showType = false, empty }: { rows: AccRow[]; showType?: boolean; empty: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3 font-medium">Davr</th>
            <th className="px-3 py-3 font-medium">Shartnoma</th>
            {showType && <th className="px-3 py-3 font-medium">Hujjat</th>}
            <th className="px-3 py-3 text-right font-medium">Sof foyda / reja</th>
            <th className="px-3 py-3 text-right font-medium">Investorga</th>
            <th className="px-3 py-3 font-medium">Holat</th>
            <th className="px-5 py-3 font-medium">Amal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-b border-slate-50 align-top">
              <td className="px-5 py-3 font-medium text-slate-900">{monthLabel(r.report.month)}</td>
              <td className="px-3 py-3">
                <div className="font-medium text-slate-900">{r.app.agreementNo}</div>
                <div className="text-xs text-slate-500">{r.app.company}</div>
              </td>
              {showType && <td className="px-3 py-3 text-slate-600">{ACC_TYPE_LABEL[r.type]}</td>}
              <td className="px-3 py-3 text-right tabular-nums">
                <div className={r.profit < r.report.plan * 0.7 ? 'text-rose-600' : 'text-slate-900'}>{shortMoney(r.profit)}</div>
                <div className="text-xs text-slate-500">reja {shortMoney(r.report.plan)}</div>
              </td>
              <td className="px-3 py-3 text-right tabular-nums">
                {r.type === 'tolov' ? (
                  <>
                    <div className="font-medium text-emerald-700">{shortMoney(r.amount)}</div>
                    <div className="text-xs text-slate-500">
                      {r.app.investorShare}% · {r.app.investor}
                    </div>
                  </>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>
              <td className="px-3 py-3">
                <Badge tone={ACC_STATUS_TONE[r.rec.status]}>{accStatusLabel(r.type, r.rec.status)}</Badge>
                {r.rec.by && (
                  <div className="mt-1 text-xs text-slate-500">
                    {r.rec.by} · {r.rec.at ? dateTime(r.rec.at) : ''}
                  </div>
                )}
                {r.rec.comment && <div className="mt-1 max-w-xs text-xs italic text-slate-600">«{r.rec.comment}»</div>}
              </td>
              <td className="px-5 py-3">
                <Actions row={r} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Actions({ row }: { row: AccRow }) {
  const { role, accSet } = useStore();
  const [pending, setPending] = useState<AccAction | null>(null);
  const [comment, setComment] = useState('');
  const actions = accActions(role, row.type, row.rec.status);
  if (!actions.length) return <span className="text-xs text-slate-400">—</span>;

  const run = (a: AccAction, text?: string) => {
    accSet(row.type, row.app.id, row.report.month, a.to, text);
    setPending(null);
    setComment('');
  };

  if (pending) {
    return (
      <div className="w-56 space-y-2">
        <textarea
          autoFocus
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Izoh (majburiy)"
          className={inputCls}
        />
        <div className="flex gap-2">
          <Button variant={pending.variant} disabled={!comment.trim()} onClick={() => run(pending, comment)} className="px-2.5 py-1 text-xs">
            {pending.label}
          </Button>
          <Button variant="ghost" onClick={() => setPending(null)} className="px-2.5 py-1 text-xs">
            Bekor
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((a) => (
        <Button key={a.to} variant={a.variant} onClick={() => (a.needComment ? setPending(a) : run(a))} className="px-2.5 py-1 text-xs">
          {a.label}
        </Button>
      ))}
    </div>
  );
}

function Transfers() {
  const { apps } = useStore();
  const list = apps.filter((a) => a.agreementNo && a.fundedAt).sort((a, b) => b.fundedAt!.localeCompare(a.fundedAt!));
  if (!list.length) return <Empty>O'tkazmalar yo'q</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3 font-medium">Sana</th>
            <th className="px-3 py-3 font-medium">Shartnoma</th>
            <th className="px-3 py-3 font-medium">Investordan</th>
            <th className="px-3 py-3 font-medium">Ijrochi sherikka</th>
            <th className="px-3 py-3 text-right font-medium">Summa</th>
            <th className="px-5 py-3 font-medium">Holat</th>
          </tr>
        </thead>
        <tbody>
          {list.map((a) => (
            <tr key={a.id} className="border-b border-slate-50">
              <td className="px-5 py-3">{date(a.fundedAt)}</td>
              <td className="px-3 py-3 font-medium text-slate-900">{a.agreementNo}</td>
              <td className="px-3 py-3">{a.investor}</td>
              <td className="px-3 py-3">{a.company}</td>
              <td className="px-3 py-3 text-right tabular-nums">{shortMoney(a.amount)}</td>
              <td className="px-5 py-3">
                <Badge tone={a.stage === 'yakunlandi' ? 'slate' : 'blue'}>{a.stage === 'yakunlandi' ? 'Shartnoma yopilgan' : "O'tkazilgan"}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Journal({ entries }: { entries: { id: string; at: string; user: string; role: Role; action: string; target?: string }[] }) {
  if (!entries.length) return <Empty>Buxgalteriya jurnalida hali yozuv yo'q. Har bir tekshiruv va tasdiq shu yerda qayd etiladi.</Empty>;
  return (
    <ul className="divide-y divide-slate-100">
      {entries.map((e) => (
        <li key={e.id} className="flex flex-wrap items-start gap-3 px-5 py-3 text-sm">
          <Badge tone={ROLE_TONE[e.role]}>{ROLES.find((r) => r.id === e.role)?.label}</Badge>
          <div className="min-w-0 flex-1">
            <p className="text-slate-800">{e.action.slice(ACC_PREFIX.length)}</p>
            <p className="text-xs text-slate-500">
              {e.user} · {dateTime(e.at)} {e.target && `· ${e.target}`}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Buxgalterlar uchun bosh sahifa */
export function AccountantHome() {
  const { role, user, apps, acc } = useStore();
  const rows = useMemo(() => accRows(apps, acc), [apps, acc]);
  const mine = visibleRows(role, rows);
  const tasks = accTasksFor(role, rows);
  const label = ROLES.find((r) => r.id === role)?.label;
  const active = apps.filter((a) => a.stage === 'moliyalashtirildi');
  const awaitingChief = mine.filter((r) => r.rec.status === 'tekshirildi').length;
  const approved = mine.filter((r) => r.rec.status === 'tasdiqlandi' || r.rec.status === 'otkazildi').length;

  return (
    <>
      <PageHeader
        title={`Xush kelibsiz, ${user}`}
        subtitle={`${label} — vakolatingiz doirasidagi ishlar`}
        action={
          <Link to="/buxgalteriya">
            <Button>
              Buxgalteriya <ArrowRight size={16} />
            </Button>
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Mening vazifalarim" value={tasks.length} hint="Sizdan harakat kutilmoqda" icon={<ClipboardCheck size={18} />} />
        <Stat label="Bosh buxgalter tasdig'ida" value={awaitingChief} hint="Tekshirilgan hujjatlar" icon={<Hourglass size={18} />} />
        <Stat label="Yopilgan hujjatlar" value={approved} hint="Tasdiqlangan yoki o'tkazilgan" icon={<CheckCircle2 size={18} />} />
        <Stat label="Faol shartnomalar" value={active.length} hint={shortMoney(active.reduce((s, a) => s + a.amount, 0))} icon={<Banknote size={18} />} />
      </div>
      <Card className="mt-6">
        <CardHeader
          title="Vazifalarim"
          action={
            <Link to="/buxgalteriya?bolim=vazifa" className="text-sm text-emerald-700 hover:underline">
              Barchasi
            </Link>
          }
        />
        <AccTable rows={tasks.slice(0, 5)} showType empty="Hozircha sizdan harakat talab qilinmaydi" />
      </Card>
    </>
  );
}
