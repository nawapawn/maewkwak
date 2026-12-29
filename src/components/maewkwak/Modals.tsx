import React, { useEffect, useState } from 'react';
import { APP_ICON_SVG, ManekiSVG, renderIconPngDataUrl, TourScreenshotSVG } from './icons';
import type { I18nDict } from './i18n';
import type { BillItem, BillType, EnvelopeId, IncomeFreq, Lang, PresetName, ReminderItem, TransactionItem } from './types';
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
            <TourScreenshotSVG stepIndex={step} />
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
  initialEnvelope: EnvelopeId;
  editingTx: TransactionItem | null;
  defaultDate: string;
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onSubmit: (data: { id?: string; envelope: EnvelopeId; title: string; amount: number; date: string }) => void;
}> = ({ open, initialEnvelope, editingTx, defaultDate, lang, t, onClose, onSubmit }) => {
  const [envelope, setEnvelope] = useState<EnvelopeId>(initialEnvelope);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(defaultDate);
  const isEn = lang === 'en';

  useEffect(() => {
    if (!open) return;
    if (editingTx) {
      setEnvelope(editingTx.envelope);
      setTitle(editingTx.title);
      setAmount(String(editingTx.amount));
      setDate(editingTx.date || defaultDate);
    } else {
      setEnvelope(initialEnvelope);
      setTitle('');
      setAmount('');
      setDate(defaultDate);
    }
  }, [open, editingTx, initialEnvelope, defaultDate]);

  return (
    <ModalSheet open={open} onClose={onClose} title={editingTx ? t.editTxTitle : t.qlTitle}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const num = parseFloat(amount);
          if (!title.trim() || !num || num <= 0) return;
          onSubmit({ id: editingTx?.id, envelope, title: title.trim(), amount: num, date });
        }}
      >
        <CustomSelect
          value={envelope}
          onChange={setEnvelope}
          options={[
            { value: 'essentials', label: isEn ? 'Essentials' : 'ซองของใช้จำเป็น' },
            { value: 'reserve', label: isEn ? 'Reserve Fund' : 'ซองเงินสำรอง' },
            { value: 'daily', label: isEn ? 'Daily (over budget)' : 'ซองรายวัน (ใช้เกินงบ)' },
            { value: 'extra_income', label: isEn ? 'Extra Income' : 'รายรับพิเศษ' },
          ]}
        />
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={isEn ? 'Entry title' : 'ชื่อรายการ'}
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
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field w-full px-3.5 py-3 text-sm tabular-nums"
          />
        </div>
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
        <button type="submit" className="w-full py-3.5 rounded-2xl bg-orange text-white text-sm font-extrabold active:scale-[0.98] transition">
          {t.saveBtn}
        </button>
      </form>
    </ModalSheet>
  );
};

export const IncomeModal: React.FC<{
  open: boolean;
  lang: Lang;
  t: I18nDict;
  onClose: () => void;
  onSubmit: (data: { name: string; amount: number; freq: IncomeFreq }) => void;
}> = ({ open, lang, t, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<IncomeFreq>('monthly');
  const isEn = lang === 'en';

  useEffect(() => {
    if (open) {
      setName('');
      setAmount('');
      setFreq('monthly');
    }
  }, [open]);

  return (
    <ModalSheet open={open} onClose={onClose} title={t.addIncomeTitle}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const num = parseFloat(amount);
          if (!name.trim() || !num || num <= 0) return;
          onSubmit({ name: name.trim(), amount: num, freq });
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
          placeholder={isEn ? 'Bill name' : 'ชื่อรายการ'}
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
              { value: 'ongoing', label: isEn ? 'Monthly recurring' : 'ประจำทุกเดือน' },
              { value: 'installment', label: isEn ? 'Installment plan' : 'ผ่อน (มีงวด)' },
            ]}
          />
        </div>
        {type === 'installment' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-chestnut/70 mb-1">{isEn ? 'Total months' : 'จำนวนงวด'}</label>
              <NumberStepper value={totalMonths} onChange={setTotalMonths} min={1} max={120} />
            </div>
            <div>
              <label className="block text-xs font-bold text-chestnut/70 mb-1">{isEn ? 'Already paid' : 'จ่ายแล้ว (งวด)'}</label>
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
