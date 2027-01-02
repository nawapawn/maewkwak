import React, { useEffect, useState } from 'react';
import { localISO } from './calculations';
import { APP_ICON_SVG, CategoryIconSVG, ManekiSVG, renderIconPngDataUrl, TourScreenshotSVG } from './icons';
import { EN_MONTHS, THAI_MONTHS, type I18nDict } from './i18n';
import { EXPENSE_CATEGORIES, getCategoryMeta, INCOME_CATEGORIES } from './presets';
import type { BillItem, BillType, CategoryId, IncomeFreq, IncomeItem, Lang, PresetName, ReminderItem, TransactionItem, TxType } from './types';
import { CustomSelect, ModalSheet, NumberStepper } from './ui';

export const OnboardingTourModal: React.FC<{
  open: boolean;
  allowPresetApply: boolean;
  t: I18nDict;
  onFinish: (preset?: PresetName) => void;
}> = ({ open, allowPresetApply, t, onFinish }) => {
  const [step, setStep] = useState(0);
  const [selectedPreset, setSelectedPreset] = useState<PresetName>('worker');

  useEffect(() => {
    if (open) {
      setStep(0);
      setSelectedPreset('worker');
    }
  }, [open]);

  if (!open) return null;
  const steps = t.tourSteps;
  const cur = steps[step] || steps[0];
  const isLast = step === steps.length - 1;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] sheet-backdrop flex items-center justify-center p-4">
      <div className="tour-card w-full max-w-[400px] overflow-hidden">
        <div className="px-5 pt-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-orange' : 'w-1.5 bg-sand'}`} />
            ))}
          </div>
          <button type="button" onClick={() => onFinish(undefined)} className="text-xs font-bold text-chestnut/60 hover:text-espresso">
            {t.tourSkip}
          </button>
        </div>

        <div className="px-5 py-2">
          <div className="w-full rounded-2xl bg-[#F6EFE0] border border-sand/70 p-3 flex items-center justify-center overflow-hidden">
            <TourScreenshotSVG stepIndex={step === 1 ? 2 : step === 2 ? 1 : 0} />
          </div>
        </div>

        <div className="px-5 pt-2 pb-4 text-center space-y-1.5">
          <h3 className="text-base font-extrabold text-espresso">{cur.title}</h3>
          <p className="text-xs text-chestnut/80 leading-relaxed">{cur.desc}</p>
        </div>

        {isLast && allowPresetApply && (
          <div className="px-5 pb-3 grid grid-cols-3 gap-2">
            {(['student', 'worker', 'blank'] as PresetName[]).map((p) => {
              const active = selectedPreset === p;
              const label = p === 'student' ? t.presetStudent : p === 'worker' ? t.presetWorker : t.presetBlank;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPreset(p)}
                  className={`py-2 rounded-xl text-xs transition ${
                    active ? 'border-2 border-orange bg-sunny/35 font-extrabold text-espresso' : 'border border-sand bg-[#FFFDF7] font-bold text-espresso'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <div className="px-5 pb-5 flex items-center gap-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-3 rounded-2xl bg-[#FFFDF7] border border-sand/70 text-xs font-extrabold text-espresso active:scale-95 transition"
            >
              {t.tourPrev}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (!isLast) setStep((s) => s + 1);
              else onFinish(allowPresetApply ? selectedPreset : undefined);
            }}
            className="shimmer-btn flex-1 py-3 rounded-2xl bg-orange text-white text-sm font-extrabold active:scale-[0.98] transition"
          >
            {isLast ? t.tourStart : t.tourNext}
          </button>
        </div>
      </div>
    </div>
  );
};

export const QuickLogModal: React.FC<{
  open: boolean;
  initialType: TxType;
  initialCategory?: CategoryId;
  editingTx: TransactionItem | null;
  defaultDate: string;
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onSubmit: (data: { id?: string; type: TxType; category: CategoryId; title: string; amount: number; date: string }) => void;
}> = ({ open, initialType, initialCategory, editingTx, defaultDate, lang, t, onClose, onSubmit }) => {
  const [txType, setTxType] = useState<TxType>(initialType);
  const [category, setCategory] = useState<CategoryId>('food');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(defaultDate);
  const isEn = lang === 'en';

  useEffect(() => {
    if (!open) return;
    if (editingTx) {
      setTxType(editingTx.type);
      setCategory(editingTx.category);
      setTitle(editingTx.title);
      setAmount(String(editingTx.amount));
      setDate(editingTx.date || defaultDate);
    } else {
      setTxType(initialType);
      setCategory(initialCategory || (initialType === 'income' ? 'salary' : 'food'));
      setTitle('');
      setAmount('');
      setDate(defaultDate);
    }
  }, [open, editingTx, initialType, initialCategory, defaultDate]);

  const categories = txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSwitchType = (nextType: TxType) => {
    setTxType(nextType);
    const list = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!list.some((c) => c.id === category)) {
      setCategory(list[0].id);
    }
  };

  return (
    <ModalSheet open={open} onClose={onClose} title={editingTx ? t.editTxTitle : t.qlTitle}>
      <form
        className="space-y-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          const num = parseFloat(amount);
          if (!num || num <= 0) return;
          const meta = getCategoryMeta(category);
          const finalTitle = title.trim() || (isEn ? meta.labelEn : meta.labelTh);
          onSubmit({ id: editingTx?.id, type: txType, category, title: finalTitle, amount: num, date });
        }}
      >
        {/* Expense / Income Segmented Switch */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#FAF7F0] border border-sand/50">
          <button
            type="button"
            onClick={() => handleSwitchType('expense')}
            className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
              txType === 'expense' ? 'bg-orange text-white shadow-sm' : 'text-chestnut/70 hover:text-espresso'
            }`}
          >
            {t.tabExpense}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchType('income')}
            className={`py-2.5 rounded-xl text-xs font-extrabold transition ${
              txType === 'income' ? 'bg-matcha text-white shadow-sm' : 'text-chestnut/70 hover:text-espresso'
            }`}
          >
            {t.tabIncome}
          </button>
        </div>

        {/* Amount + Date */}
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={isEn ? 'Amount (฿)' : 'จำนวนเงิน (฿)'}
            className="field w-full px-3.5 py-3 text-base tabular-nums font-extrabold"
          />
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field w-full px-3.5 py-3 text-sm tabular-nums"
          />
        </div>

        {/* Quick Amount Chips */}
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Quick amounts">
          {[50, 100, 200, 500, 1000].map((v) => (
            <button
              key={v}
              type="button"
              className="mk-chip"
              onClick={() => {
                const cur = parseFloat(amount) || 0;
                setAmount(String(Number((cur + v).toFixed(2))));
              }}
            >
              +{v.toLocaleString()}
            </button>
          ))}
        </div>

        {/* Category Picker Grid */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-chestnut/75">{t.categoryLabel}</div>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-center transition active:scale-95 ${
                    active
                      ? txType === 'income'
                        ? 'border-2 border-matcha bg-matcha/10 font-extrabold text-espresso'
                        : 'border-2 border-orange bg-sunny/25 font-extrabold text-espresso'
                      : 'border-sand/50 bg-[#FFFDF7] font-semibold text-chestnut/80 hover:border-sand'
                  }`}
                >
                  <CategoryIconSVG id={c.id} className="w-8 h-8" />
                  <span className="text-[11px] leading-tight line-clamp-1">{isEn ? c.labelEn : c.labelTh}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Note */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.noteOptionalPlaceholder}
          className="field w-full px-3.5 py-3 text-sm"
        />

        <button
          type="submit"
          className={`w-full py-3.5 rounded-2xl text-white text-sm font-extrabold active:scale-[0.98] transition ${
            txType === 'income' ? 'bg-matcha' : 'bg-orange'
          }`}
        >
          {t.saveBtn}
        </button>
      </form>
    </ModalSheet>
  );
};

export const IncomeModal: React.FC<{
  open: boolean;
  editingIncome: IncomeItem | null;
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onSubmit: (data: { id?: string; name: string; amount: number; freq: IncomeFreq }) => void;
}> = ({ open, editingIncome, lang, t, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<IncomeFreq>('monthly');
  const isEn = lang === 'en';

  useEffect(() => {
    if (!open) return;
    if (editingIncome) {
      setName(editingIncome.name);
      setAmount(String(editingIncome.amount));
      setFreq(editingIncome.freq);
    } else {
      setName('');
      setAmount('');
      setFreq('monthly');
    }
  }, [open, editingIncome]);

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={editingIncome ? (isEn ? 'Edit recurring income' : 'แก้ไขรายรับประจำ') : t.addIncomeTitle}
    >
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const num = parseFloat(amount);
          if (!name.trim() || !num || num <= 0) return;
          onSubmit({ id: editingIncome?.id, name: name.trim(), amount: num, freq });
        }}
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isEn ? 'e.g. Salary, Allowance, Freelance' : 'เช่น เงินเดือน, ค่าขนม, ฟรีแลนซ์'}
          className="field w-full px-3.5 py-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={isEn ? 'Amount' : 'จำนวนเงิน'}
            className="field w-full px-3.5 py-3 text-sm tabular-nums font-bold"
          />
          <CustomSelect
            value={freq}
            onChange={setFreq}
            options={[
              { value: 'monthly', label: isEn ? 'Monthly' : 'รายเดือน' },
              { value: 'daily_all', label: isEn ? 'Daily (all days)' : 'รายวัน (ทุกวัน)' },
              { value: 'daily_weekdays', label: isEn ? 'Weekdays (Mon-Fri)' : 'รายวัน (จ.-ศ.)' },
            ]}
          />
        </div>
        <button type="submit" className="w-full py-3.5 rounded-2xl bg-espresso text-white text-sm font-extrabold">
          {t.saveBtn}
        </button>
      </form>
    </ModalSheet>
  );
};

export const BillModal: React.FC<{
  open: boolean;
  editingBill: BillItem | null;
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onSubmit: (data: { id?: string; name: string; amount: number; type: BillType; totalMonths: number; paidBeforeBase: number }) => void;
}> = ({ open, editingBill, lang, t, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<BillType>('ongoing');
  const [totalMonths, setTotalMonths] = useState(6);
  const [paidBeforeBase, setPaidBeforeBase] = useState(0);
  const isEn = lang === 'en';

  useEffect(() => {
    if (!open) return;
    if (editingBill) {
      setName(editingBill.name);
      setAmount(String(editingBill.amount));
      setType(editingBill.type);
      setTotalMonths(editingBill.totalMonths || 6);
      setPaidBeforeBase(editingBill.paidBeforeBase || 0);
    } else {
      setName('');
      setAmount('');
      setType('ongoing');
      setTotalMonths(6);
      setPaidBeforeBase(0);
    }
  }, [open, editingBill]);

  return (
    <ModalSheet open={open} onClose={onClose} title={t.billModalTitle}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const num = parseFloat(amount);
          if (!name.trim() || !num || num <= 0) return;
          onSubmit({
            id: editingBill?.id,
            name: name.trim(),
            amount: num,
            type,
            totalMonths: type === 'installment' ? Math.max(1, totalMonths) : 0,
            paidBeforeBase: type === 'installment' ? Math.max(0, paidBeforeBase) : 0,
          });
        }}
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isEn ? 'e.g. Rent, Wi-Fi, Phone installment' : 'เช่น ค่าห้อง, ค่าเน็ต, ผ่อนมือถือ'}
          className="field w-full px-3.5 py-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min="0.01"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={isEn ? 'Baht / month' : 'บาท/เดือน'}
            className="field w-full px-3.5 py-3 text-sm tabular-nums font-bold"
          />
          <CustomSelect
            value={type}
            onChange={setType}
            options={[
              { value: 'ongoing', label: isEn ? 'Monthly bill' : 'บิลประจำทุกเดือน' },
              { value: 'installment', label: isEn ? 'Installment' : 'ผ่อนชำระ (มีงวด)' },
            ]}
          />
        </div>
        {type === 'installment' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-chestnut/70 mb-1">{isEn ? 'Total months' : 'จำนวนงวดทั้งหมด'}</label>
              <NumberStepper value={totalMonths} onChange={setTotalMonths} min={1} max={120} />
            </div>
            <div>
              <label className="block text-xs font-bold text-chestnut/70 mb-1">{isEn ? 'Already paid' : 'จ่ายไปแล้ว (งวด)'}</label>
              <NumberStepper value={paidBeforeBase} onChange={setPaidBeforeBase} min={0} max={120} />
            </div>
          </div>
        )}
        <button type="submit" className="w-full py-3.5 rounded-2xl bg-espresso text-white text-sm font-extrabold">
          {t.saveBtn}
        </button>
      </form>
    </ModalSheet>
  );
};

export const RemindersModal: React.FC<{
  open: boolean;
  reminders: ReminderItem[];
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onRequestNotif: () => void;
  onTestNotif: () => void;
  onExportIcs: () => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onAddReminder: (time: string, label: string) => void;
}> = ({ open, reminders, lang, t, onClose, onRequestNotif, onTestNotif, onExportIcs, onToggleReminder, onDeleteReminder, onAddReminder }) => {
  const [time, setTime] = useState('20:00');
  const [label, setLabel] = useState('');
  const isEn = lang === 'en';

  return (
    <ModalSheet open={open} onClose={onClose} title={t.remTitle}>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onRequestNotif} className="py-2.5 rounded-2xl bg-espresso text-white text-xs font-bold active:scale-95 transition">
          {t.allowNotif}
        </button>
        <button type="button" onClick={onTestNotif} className="py-2.5 rounded-2xl bg-[#FFFDF7] border border-sand/70 text-espresso text-xs font-bold active:scale-95 transition">
          {t.testNotif}
        </button>
      </div>

      <button type="button" onClick={onExportIcs} className="w-full py-3 rounded-2xl bg-matcha text-white text-xs font-extrabold active:scale-[0.98] transition">
        {t.syncIcs}
      </button>

      <div className="divide-y divide-sand/30">
        {reminders
          .slice()
          .sort((a, b) => a.time.localeCompare(b.time))
          .map((r) => (
            <div key={r.id} className="py-3 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                <input type="checkbox" checked={r.enabled} onChange={() => onToggleReminder(r.id)} className="w-4 h-4 accent-orange rounded" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold tabular-nums text-espresso">{r.time}</div>
                  <div className="text-[11px] text-chestnut/70 truncate">{r.label}</div>
                </div>
              </label>
              <button type="button" onClick={() => onDeleteReminder(r.id)} className="text-chestnut/45 hover:text-crimson p-1" aria-label={t.delBtn}>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
      </div>

      <form
        className="flex items-center gap-2 pt-2 border-t border-sand/50"
        onSubmit={(e) => {
          e.preventDefault();
          if (!time || !label.trim()) return;
          onAddReminder(time, label.trim());
          setLabel('');
        }}
      >
        <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="field px-3 py-2.5 text-xs font-bold tabular-nums" />
        <input
          type="text"
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={isEn ? 'Reminder note' : 'ข้อความเตือน'}
          className="field flex-1 min-w-0 px-3 py-2.5 text-xs"
        />
        <button type="submit" className="px-3.5 py-2.5 rounded-xl bg-orange text-white text-xs font-extrabold shrink-0">
          {t.addShort}
        </button>
      </form>
    </ModalSheet>
  );
};

export const InstallModal: React.FC<{
  open: boolean;
  canNativeInstall: boolean;
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onNativeInstall: () => void;
  onToast: (msg: string) => void;
}> = ({ open, canNativeInstall, lang, t, onClose, onNativeInstall, onToast }) => {
  const [os, setOs] = useState<'ios' | 'android'>('ios');
  const isEn = lang === 'en';

  const downloadSvg = () => {
    const blob = new Blob([APP_ICON_SVG], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maewkwak-icon.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast(isEn ? 'Saved maewkwak-icon.svg' : 'บันทึกไอคอน .SVG แล้ว');
  };

  const downloadPng = async () => {
    const dataUrl = await renderIconPngDataUrl(512);
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'maewkwak-icon-512.png';
    a.click();
    onToast(isEn ? 'Saved maewkwak-icon-512.png' : 'บันทึกไอคอน .PNG (512px) แล้ว');
  };

  return (
    <ModalSheet open={open} onClose={onClose} title={t.installTitle}>
      {canNativeInstall && (
        <button type="button" onClick={onNativeInstall} className="w-full py-3.5 rounded-2xl bg-orange text-white text-sm font-extrabold">
          {t.pwaInstallNow}
        </button>
      )}

      <div className="pb-4 border-b border-sand/30 flex items-center gap-3">
        <div className="w-14 h-14 rounded-2xl shrink-0 shadow-md overflow-hidden">
          <ManekiSVG pose="mini" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold text-espresso">{t.appIconTitle}</div>
          <div className="text-[11px] text-espresso/60">Favicon · Home Screen · 512px</div>
          <div className="flex items-center gap-1.5 mt-2">
            <button type="button" onClick={downloadPng} className="px-2.5 py-1 rounded-full bg-orange text-white text-[11px] font-bold active:scale-95 transition">
              {t.dlPng}
            </button>
            <button type="button" onClick={downloadSvg} className="px-2.5 py-1 rounded-full bg-white border border-sand/70 text-espresso text-[11px] font-bold active:scale-95 transition">
              {t.dlSvg}
            </button>
          </div>
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-sand/60 space-y-2.5">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setOs('ios')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold ${os === 'ios' ? 'bg-espresso text-white' : 'text-espresso/65'}`}
          >
            iOS Safari
          </button>
          <button
            type="button"
            onClick={() => setOs('android')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold ${os === 'android' ? 'bg-espresso text-white' : 'text-espresso/65'}`}
          >
            Android Chrome
          </button>
        </div>
        <ol className="text-xs text-espresso/85 space-y-1.5 list-decimal list-inside">
          {os === 'ios' ? (
            isEn ? (
              <>
                <li>Open in Safari</li>
                <li>Tap the Share button at the bottom</li>
                <li>Choose Add to Home Screen</li>
              </>
            ) : (
              <>
                <li>เปิดใน Safari</li>
                <li>กดปุ่มแชร์ด้านล่าง</li>
                <li>เลือก เพิ่มไปยังหน้าจอโฮม</li>
              </>
            )
          ) : isEn ? (
            <>
              <li>Open in Chrome</li>
              <li>Tap the 3-dot menu</li>
              <li>Choose Install app</li>
            </>
          ) : (
            <>
              <li>เปิดใน Chrome</li>
              <li>แตะเมนูจุด 3 จุด</li>
              <li>เลือก ติดตั้งแอป</li>
            </>
          )}
        </ol>
      </div>
    </ModalSheet>
  );
};

export const DatePickerModal: React.FC<{
  open: boolean;
  viewYear: number;
  viewMonth: number;
  selectedDate: string;
  lang: Lang;
  onClose: () => void;
  onSelectDate: (year: number, month: number, day: number) => void;
  onJumpToday: () => void;
}> = ({ open, viewYear, viewMonth, selectedDate, lang, onClose, onSelectDate, onJumpToday }) => {
  const [pickYear, setPickYear] = useState(viewYear);
  const [pickMonth, setPickMonth] = useState(viewMonth);
  const [mode, setMode] = useState<'days' | 'months'>('days');
  const isEn = lang === 'en';

  useEffect(() => {
    if (open) {
      setPickYear(viewYear);
      setPickMonth(viewMonth);
      setMode('days');
    }
  }, [open, viewYear, viewMonth]);

  const months = isEn ? EN_MONTHS : THAI_MONTHS;
  const weekdays = isEn ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] : ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const firstDow = new Date(pickYear, pickMonth, 1).getDay();
  const daysInMonth = new Date(pickYear, pickMonth + 1, 0).getDate();
  const todayIso = localISO(new Date());
  const displayYear = isEn ? String(pickYear) : `พ.ศ. ${pickYear + 543}`;

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const stepPickMonth = (delta: -1 | 1) => {
    const next = new Date(pickYear, pickMonth + delta, 1);
    setPickYear(next.getFullYear());
    setPickMonth(next.getMonth());
  };

  return (
    <ModalSheet open={open} onClose={onClose} title={isEn ? 'Select Date' : 'เลือกวันที่ เดือน ปี'}>
      {/* Year & Month Switcher Bar */}
      <div className="flex items-center justify-between gap-2 bg-[#FAF7F0] border border-sand/50 rounded-2xl p-1.5">
        <button
          type="button"
          onClick={() => (mode === 'months' ? setPickYear((y) => y - 1) : stepPickMonth(-1))}
          className="w-9 h-9 rounded-xl bg-white border border-sand/45 flex items-center justify-center text-espresso hover:border-orange active:scale-90 transition"
          aria-label={mode === 'months' ? 'Previous year' : 'Previous month'}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setMode((m) => (m === 'days' ? 'months' : 'days'))}
          className="flex-1 min-h-[36px] px-3 rounded-xl hover:bg-white text-sm font-extrabold text-espresso flex items-center justify-center gap-1.5 transition"
        >
          <span>{mode === 'days' ? `${months[pickMonth]} ${isEn ? pickYear : pickYear + 543}` : displayYear}</span>
          <svg
            className={`w-3.5 h-3.5 text-orange transition-transform ${mode === 'months' ? 'rotate-180' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => (mode === 'months' ? setPickYear((y) => y + 1) : stepPickMonth(1))}
          className="w-9 h-9 rounded-xl bg-white border border-sand/45 flex items-center justify-center text-espresso hover:border-orange active:scale-90 transition"
          aria-label={mode === 'months' ? 'Next year' : 'Next month'}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {mode === 'months' ? (
        <div className="space-y-3">
          {/* Quick Year Chips */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {[pickYear - 2, pickYear - 1, pickYear, pickYear + 1, pickYear + 2].map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setPickYear(y)}
                className={`min-h-[32px] px-3 rounded-full text-xs font-extrabold tabular-nums transition ${
                  y === pickYear ? 'bg-espresso text-white' : 'bg-[#FAF7F0] border border-sand/50 text-espresso hover:border-orange'
                }`}
              >
                {isEn ? y : y + 543}
              </button>
            ))}
          </div>

          {/* 12 Months Grid */}
          <div className="grid grid-cols-4 gap-2">
            {months.map((label, idx) => {
              const active = idx === pickMonth;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setPickMonth(idx);
                    setMode('days');
                  }}
                  className={`min-h-[42px] rounded-2xl text-xs font-extrabold transition active:scale-95 ${
                    active
                      ? 'bg-orange text-white shadow-sm'
                      : 'bg-[#FAF7F0] border border-sand/45 text-espresso hover:border-orange'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdays.map((wd) => (
              <div key={wd} className="text-[11px] font-bold text-chestnut/60 py-1">
                {wd}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} className="h-10" />;
              const iso = `${pickYear}-${String(pickMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = iso === selectedDate;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => onSelectDate(pickYear, pickMonth, day)}
                  className={`h-10 rounded-xl text-xs font-extrabold tabular-nums flex flex-col items-center justify-center transition active:scale-90 ${
                    isSelected
                      ? 'bg-orange text-white shadow-sm'
                      : isToday
                        ? 'bg-sunny/45 text-espresso border border-orange/60'
                        : 'text-espresso hover:bg-[#FAF7F0]'
                  }`}
                >
                  <span>{day}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onJumpToday}
          className="py-3 rounded-2xl bg-[#FAF7F0] border border-sand/60 text-xs font-extrabold text-espresso hover:border-orange active:scale-95 transition"
        >
          {isEn ? 'Jump to Today' : 'กลับไปวันนี้'}
        </button>
        <button
          type="button"
          onClick={() => {
            const safeDay = Math.min(
              new Date(pickYear, pickMonth + 1, 0).getDate(),
              /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) ? Number(selectedDate.slice(8, 10)) : 1
            );
            onSelectDate(pickYear, pickMonth, safeDay);
          }}
          className="py-3 rounded-2xl bg-espresso text-white text-xs font-extrabold active:scale-95 transition"
        >
          {isEn ? 'Use this month' : 'เลือกเดือนนี้'}
        </button>
      </div>
    </ModalSheet>
  );
};

export const ResetModal: React.FC<{
  open: boolean;
  t: I18nDict;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ open, t, onClose, onConfirm }) => (
  <ModalSheet open={open} onClose={onClose}>
    <div className="flex items-center gap-3">
      <div className="mascot-badge w-14 h-14 shrink-0">
        <ManekiSVG pose="think" />
      </div>
      <div>
        <h3 className="text-base font-extrabold text-crimson">{t.resetConfirmTitle}</h3>
        <p className="text-xs text-chestnut/75 mt-0.5">{t.resetConfirmSub}</p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2.5">
      <button type="button" onClick={onClose} className="py-3 rounded-2xl border border-sand/70 bg-[#FFFDF7] text-sm font-bold text-espresso">
        {t.cancelBtn}
      </button>
      <button type="button" onClick={onConfirm} className="py-3 rounded-2xl bg-crimson text-white text-sm font-extrabold">
        {t.resetConfirmBtn}
      </button>
    </div>
  </ModalSheet>
);
