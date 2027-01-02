import React, { useEffect, useRef, useState } from 'react';
import { formatBaht } from './calculations';
import { CategoryIconSVG } from './icons';
import { EXPENSE_CATEGORIES, getCategoryMeta, INCOME_CATEGORIES } from './presets';
import { recognizeSlipImage } from './slipOcr';
import { parseBankNotification, type ParsedAutoTx } from './slipParser';
import type { CategoryId, Lang, TxType } from './types';
import { ModalSheet } from './ui';

interface SlipScanModalProps {
  open: boolean;
  initialFiles?: File[];
  autoSaveSlip: boolean;
  merchantMemory?: Record<string, CategoryId>;
  lang: Lang;
  onClose: () => void;
  onConsumeInitialFiles: () => void;
  onCommitAutoTx: (tx: ParsedAutoTx) => 'insert' | 'merge' | 'duplicate';
}

const SAMPLE_NOTIS = [
  {
    label: 'K PLUS · โอนออก 185 ฿',
    title: 'K PLUS',
    body: 'โอนเงินออก 185.00 บาท ไปยัง ร้านกาแฟอเมซอน ยอดคงเหลือ 14,200.50 บาท',
  },
  {
    label: 'TrueMoney · 7-Eleven 89 ฿',
    title: 'TrueMoney',
    body: 'ชำระเงิน 89.00 บาท ที่ 7-Eleven สาขาสยาม ยอดคงเหลือ 411.00 บาท',
  },
  {
    label: 'SCB · เงินเข้า 3,500 ฿',
    title: 'SCB EASY',
    body: 'เงินเข้าบัญชี +3,500.00 บาท จาก โบนัสพิเศษ ยอดคงเหลือ 28,500.00 บาท',
  },
];

export const SlipScanModal: React.FC<SlipScanModalProps> = ({
  open,
  initialFiles,
  autoSaveSlip,
  merchantMemory,
  lang,
  onClose,
  onConsumeInitialFiles,
  onCommitAutoTx,
}) => {
  const isEn = lang === 'en';
  const [tab, setTab] = useState<'slip' | 'noti'>('slip');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [draft, setDraft] = useState<ParsedAutoTx | null>(null);
  const [draftAmount, setDraftAmount] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCat, setDraftCat] = useState<CategoryId>('food');
  const [draftType, setDraftType] = useState<TxType>('expense');
  const [notiTitle, setNotiTitle] = useState('K PLUS');
  const [notiBody, setNotiBody] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setBusy(true);
    setDraft(null);
    setProgress(10);
    let savedCount = 0;
    let mergedCount = 0;
    let dupCount = 0;
    let needsReview: ParsedAutoTx | null = null;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setStatusMsg(
        isEn
          ? `Reading slip ${i + 1}/${files.length} on device...`
          : `กำลังอ่านสลิป ${i + 1}/${files.length} บนเครื่อง...`
      );
      try {
        const parsed = await recognizeSlipImage(f, merchantMemory, (_stage, pct) => {
          setProgress(Math.round(((i + pct / 100) / files.length) * 100));
        });
        if (autoSaveSlip && parsed.amount && parsed.amount > 0) {
          const res = onCommitAutoTx(parsed);
          if (res === 'insert') savedCount++;
          else if (res === 'merge') mergedCount++;
          else dupCount++;
        } else {
          needsReview = parsed;
        }
      } catch {
        setStatusMsg(isEn ? 'Could not read image' : 'อ่านรูปภาพไม่สำเร็จ ลองเลือกรูปที่ชัดขึ้น');
      }
    }

    setBusy(false);
    setProgress(100);

    if (needsReview) {
      setDraft(needsReview);
      setDraftAmount(needsReview.amount ? String(needsReview.amount) : '');
      setDraftTitle(needsReview.title);
      setDraftCat(needsReview.category);
      setDraftType(needsReview.type);
      setStatusMsg(
        needsReview.amount
          ? isEn
            ? 'Review & tap Save'
            : 'ตรวจสอบข้อมูลแล้วกดบันทึก'
          : isEn
            ? 'Amount not found — enter manually'
            : 'ไม่พบยอดเงินในสลิป กรุณากรอกยอดเอง'
      );
    } else if (savedCount > 0 || mergedCount > 0 || dupCount > 0) {
      const parts: string[] = [];
      if (savedCount > 0) parts.push(isEn ? `Saved ${savedCount}` : `บันทึกอัตโนมัติ ${savedCount} รายการ`);
      if (mergedCount > 0) parts.push(isEn ? `Merged ${mergedCount}` : `รวมกับแจ้งเตือน ${mergedCount} รายการ`);
      if (dupCount > 0) parts.push(isEn ? `Skipped ${dupCount} dup` : `ข้ามรายการซ้ำ ${dupCount}`);
      setStatusMsg(parts.join(' · '));
    }
  };

  useEffect(() => {
    if (open && initialFiles && initialFiles.length > 0) {
      setTab('slip');
      const batch = [...initialFiles];
      onConsumeInitialFiles();
      void processFiles(batch);
    }
  }, [open, initialFiles]);

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(draftAmount);
    if (!draft || !num || num <= 0) return;
    const meta = getCategoryMeta(draftCat);
    onCommitAutoTx({
      ...draft,
      type: draftType,
      amount: num,
      title: draftTitle.trim() || (isEn ? meta.labelEn : meta.labelTh),
      category: draftCat,
    });
    setDraft(null);
    setStatusMsg(isEn ? 'Saved!' : 'บันทึกเรียบร้อย!');
  };

  const handleTestNoti = (tTitle: string, tBody: string) => {
    const parsed = parseBankNotification(tTitle, tBody, Date.now(), merchantMemory);
    if (!parsed || !parsed.amount) {
      setStatusMsg(isEn ? 'Ignored (OTP / promo / no amount found)' : 'ข้ามข้อความนี้ (เป็น OTP/โปรโมชัน หรือไม่พบยอดเงิน)');
      return;
    }
    const res = onCommitAutoTx(parsed);
    if (res === 'duplicate') {
      setStatusMsg(isEn ? 'Skipped duplicate notification' : 'ข้ามรายการซ้ำแล้ว');
    } else if (res === 'merge') {
      setStatusMsg(isEn ? `Merged with slip (${formatBaht(parsed.amount)})` : `รวมข้อมูลกับสลิปแล้ว (${formatBaht(parsed.amount)})`);
    } else {
      setStatusMsg(
        isEn
          ? `Auto-logged ${parsed.type === 'income' ? '+' : '-'}${formatBaht(parsed.amount)} · ${parsed.title}`
          : `จดให้อัตโนมัติแล้ว ${parsed.type === 'income' ? '+' : '-'}${formatBaht(parsed.amount)} · ${parsed.title}`
      );
    }
  };

  const categories = draftType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <ModalSheet open={open} onClose={onClose} title={isEn ? 'Auto-Log (Slip & Bank Noti)' : 'จดอัตโนมัติ (สลิป & แจ้งเตือน)'}>
      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#FAF7F0] border border-sand/50">
        <button
          type="button"
          onClick={() => {
            setTab('slip');
            setStatusMsg('');
          }}
          className={`py-2 rounded-xl text-xs font-extrabold transition ${
            tab === 'slip' ? 'bg-espresso text-white shadow-sm' : 'text-chestnut/70 hover:text-espresso'
          }`}
        >
          {isEn ? 'Scan Slip' : 'สแกนรูปสลิป'}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('noti');
            setStatusMsg('');
          }}
          className={`py-2 rounded-xl text-xs font-extrabold transition ${
            tab === 'noti' ? 'bg-espresso text-white shadow-sm' : 'text-chestnut/70 hover:text-espresso'
          }`}
        >
          {isEn ? 'Test Bank Noti' : 'ทดสอบแจ้งเตือนธนาคาร'}
        </button>
      </div>

      {tab === 'slip' ? (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              e.target.value = '';
              if (list.length > 0) void processFiles(list);
            }}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-sand hover:border-orange bg-[#FAF7F0] flex flex-col items-center justify-center gap-2 text-center transition active:scale-[0.99] disabled:opacity-60"
          >
            <span className="w-11 h-11 rounded-2xl bg-orange/15 text-orange flex items-center justify-center">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7V5a2 2 0 0 1 2-2h2" />
                <path d="M16 3h2a2 2 0 0 1 2 2v2" />
                <path d="M20 17v2a2 2 0 0 1-2 2h-2" />
                <path d="M8 21H6a2 2 0 0 1-2-2v-2" />
                <line x1="7" y1="12" x2="17" y2="12" />
              </svg>
            </span>
            <div className="text-sm font-extrabold text-espresso">
              {busy
                ? isEn
                  ? `Reading slip... ${progress}%`
                  : `กำลังอ่านสลิป... ${progress}%`
                : isEn
                  ? 'Tap to pick slip images (or Ctrl+V)'
                  : 'แตะเพื่อเลือกรูปสลิป (หรือกด Ctrl+V วางรูป)'}
            </div>
            <div className="text-[11px] text-chestnut/65">
              {isEn
                ? '100% processed on your device · Auto-detects amount, date & category'
                : 'อ่านบนเครื่อง 100% ไม่ส่งรูปออกนอกเครื่อง · แยกยอดและหมวดให้อัตโนมัติ'}
            </div>
          </button>

          {busy && (
            <div className="h-2 w-full rounded-full bg-sand/30 overflow-hidden">
              <div className="env-progress-fill h-full bg-orange rounded-full" style={{ width: `${Math.max(8, progress)}%` }} />
            </div>
          )}

          {statusMsg && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-matcha/10 border border-matcha/25 text-xs font-bold text-espresso text-center">
              {statusMsg}
            </div>
          )}

          {draft && (
            <form onSubmit={handleSaveDraft} className="space-y-3 pt-2 border-t border-sand/40">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={draftAmount}
                  onChange={(e) => setDraftAmount(e.target.value)}
                  placeholder={isEn ? 'Amount (฿)' : 'จำนวนเงิน (฿)'}
                  className="field w-full px-3.5 py-2.5 text-sm tabular-nums font-extrabold"
                />
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder={isEn ? 'Title / Shop' : 'ชื่อรายการ / ร้านค้า'}
                  className="field w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDraftCat(c.id)}
                    className={`p-1.5 rounded-xl border flex flex-col items-center gap-0.5 transition ${
                      draftCat === c.id ? 'border-2 border-orange bg-sunny/25 font-extrabold' : 'border-sand/45 bg-[#FFFDF7]'
                    }`}
                  >
                    <CategoryIconSVG id={c.id} className="w-7 h-7" />
                    <span className="text-[11px]">{isEn ? c.labelEn : c.labelTh}</span>
                  </button>
                ))}
              </div>
              <button type="submit" className="w-full py-3 rounded-2xl bg-orange text-white text-sm font-extrabold">
                {isEn ? 'Save entry' : 'บันทึกรายการ'}
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-chestnut/75 leading-relaxed">
            {isEn
              ? 'Try how MaewKwak automatically parses Thai bank notifications (runs automatically in background on the Android app):'
              : 'ลองกดตัวอย่างแจ้งเตือนธนาคาร หรือพิมพ์ข้อความแจ้งเตือน เพื่อดูระบบจดให้อัตโนมัติ (ในแอป Android จะทำงานเบื้องหลังให้อัตโนมัติ):'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_NOTIS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setNotiTitle(s.title);
                  setNotiBody(s.body);
                  handleTestNoti(s.title, s.body);
                }}
                className="mk-chip"
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={notiTitle}
              onChange={(e) => setNotiTitle(e.target.value)}
              placeholder={isEn ? 'Bank app name (e.g. K PLUS)' : 'ชื่อแอปธนาคาร (เช่น K PLUS, SCB EASY)'}
              className="field w-full px-3.5 py-2.5 text-xs font-bold"
            />
            <textarea
              rows={2}
              value={notiBody}
              onChange={(e) => setNotiBody(e.target.value)}
              placeholder={isEn ? 'Paste bank notification message...' : 'วางข้อความแจ้งเตือนธนาคาร เช่น โอนเงินออก 120.00 บาท...'}
              className="field w-full px-3.5 py-2.5 text-xs"
            />
            <button
              type="button"
              disabled={!notiBody.trim()}
              onClick={() => handleTestNoti(notiTitle, notiBody)}
              className="w-full py-3 rounded-2xl bg-espresso text-white text-xs font-extrabold disabled:opacity-45 active:scale-[0.98] transition"
            >
              {isEn ? 'Parse & Auto-Log' : 'อ่านข้อความและจดอัตโนมัติ'}
            </button>
          </div>
          {statusMsg && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-matcha/10 border border-matcha/25 text-xs font-bold text-espresso text-center">
              {statusMsg}
            </div>
          )}
        </div>
      )}
    </ModalSheet>
  );
};
