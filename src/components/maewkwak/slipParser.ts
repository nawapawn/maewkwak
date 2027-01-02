import { localISO } from './calculations';
import type { CategoryId, TransactionItem, TxSource, TxType } from './types';

export interface ParsedAutoTx {
  type: TxType;
  amount: number | null;
  date: string; // YYYY-MM-DD
  timestamp: number;
  title: string;
  counterparty?: string;
  bank?: string;
  category: CategoryId;
  source: TxSource;
  slipHash: string;
  rawText: string;
}

const THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';

export function normalizeThaiText(raw: string): string {
  let s = raw || '';
  for (let i = 0; i < 10; i++) {
    s = s.replaceAll(THAI_DIGITS[i], String(i));
  }
  // Fix split sara am (ํ + า -> ำ)
  s = s.replace(/\u0E4D\s*\u0E32/g, '\u0E33');
  return s.replace(/\r/g, '\n');
}

export function computeSimpleHash(text: string): string {
  const norm = normalizeThaiText(text).replace(/\s+/g, ' ').trim().toLowerCase();
  let h1 = 0xdeadbeef ^ norm.length;
  let h2 = 0x41c6ce57 ^ norm.length;
  for (let i = 0; i < norm.length; i++) {
    const ch = norm.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'));
}

const THAI_MONTH_MAP: Record<string, number> = {
  'ม.ค.': 0, 'มกราคม': 0, 'jan': 0,
  'ก.พ.': 1, 'กุมภาพันธ์': 1, 'feb': 1,
  'มี.ค.': 2, 'มีนาคม': 2, 'mar': 2,
  'เม.ย.': 3, 'เมษายน': 3, 'apr': 3,
  'พ.ค.': 4, 'พฤษภาคม': 4, 'may': 4,
  'มิ.ย.': 5, 'มิถุนายน': 5, 'jun': 5,
  'ก.ค.': 6, 'กรกฎาคม': 6, 'jul': 6,
  'ส.ค.': 7, 'สิงหาคม': 7, 'aug': 7,
  'ก.ย.': 8, 'กันยายน': 8, 'sep': 8,
  'ต.ค.': 9, 'ตุลาคม': 9, 'oct': 9,
  'พ.ย.': 10, 'พฤศจิกายน': 10, 'nov': 10,
  'ธ.ค.': 11, 'ธันวาคม': 11, 'dec': 11,
};

const CATEGORY_KEYWORDS: Array<{ cat: CategoryId; words: string[] }> = [
  {
    cat: 'food',
    words: [
      '7-eleven', 'cp all', 'cafe', 'coffee', 'amazon', 'starbucks', 'grabfood', 'lineman', 'foodpanda',
      'shopeefood', 'kfc', 'mcdonald', 'mk ', 'suki', 'shabu', 'sushi', 'ramen', 'pizza', 'swensen',
      'ชา', 'กาแฟ', 'ข้าว', 'อาหาร', 'ก๋วยเตี๋ยว', 'หมูกระทะ', 'เบเกอรี่', 'ขนม', 'น้ำดื่ม', 'ครัว', 'ส้มตำ', 'ไก่ทอด', 'ร้านอาหาร',
    ],
  },
  {
    cat: 'transport',
    words: [
      'bts', 'mrt', 'grab', 'bolt', 'taxi', 'ptt', 'pt ', 'bangchak', 'shell', 'caltex', 'esso',
      'น้ำมัน', 'ปั๊ม', 'ทางด่วน', 'easy pass', 'm-pass', 'วิน', 'รถไฟฟ้า', 'เดินทาง', 'ค่าโดยสาร', 'จอดรถ',
    ],
  },
  {
    cat: 'bills',
    words: [
      'ais', 'true', 'dtac', 'nt ', '3bb', 'การไฟฟ้า', 'กฟน', 'กฟภ', 'mea', 'pea', 'การประปา', 'mwa', 'pwa',
      'ค่าไฟ', 'ค่าน้ำ', 'ค่าเน็ต', 'ค่าห้อง', 'ค่าเช่า', 'คอนโด', 'หอพัก', 'ผ่อน', 'บัตรเครดิต', 'spaylater', 'netflix', 'spotify', 'youtube', 'icloud',
    ],
  },
  {
    cat: 'health',
    words: ['โรงพยาบาล', 'คลินิก', 'ร้านยา', 'เภสัช', 'boots', 'watsons', 'hospital', 'clinic', 'pharmacy', 'ฟิตเนส', 'ยิม'],
  },
  {
    cat: 'shopping',
    words: [
      'shopee', 'lazada', 'tiktok', 'lotus', 'big c', 'makro', 'tops', 'central', 'robinson', 'uniqlo',
      'h&m', 'ikea', 'homepro', 'mr.diy', 'miniso', 'eveandboy', 'sephora', 'ซุปเปอร์', 'ตลาด', 'ห้าง', 'ซื้อของ', 'ช้อป',
    ],
  },
];

export function inferCategory(
  text: string,
  type: TxType,
  counterparty?: string,
  merchantMemory?: Record<string, CategoryId>
): CategoryId {
  if (type === 'income') {
    const low = text.toLowerCase();
    if (/เงินเดือน|salary|payroll/.test(low)) return 'salary';
    if (/โบนัส|bonus|คืนเงิน|refund/.test(low)) return 'bonus';
    return 'freelance';
  }

  // 1. Check user's remembered merchant -> category mapping first
  if (counterparty && merchantMemory) {
    const key = counterparty.trim().toLowerCase();
    if (merchantMemory[key]) return merchantMemory[key];
  }

  // 2. Keyword match across counterparty + full text
  const hay = `${counterparty || ''} ${text}`.toLowerCase();
  for (const group of CATEGORY_KEYWORDS) {
    if (group.words.some((w) => hay.includes(w))) {
      return group.cat;
    }
  }
  return 'other';
}

function extractAmountFromLines(lines: string[]): number | null {
  const cleanNum = (s: string) => {
    const v = parseFloat(s.replace(/,/g, '').replace(/\s+/g, ''));
    return Number.isFinite(v) && v > 0 && v < 10_000_000 ? v : null;
  };

  // Pass 1: Line with explicit amount label (skip fee lines)
  for (const line of lines) {
    if (/ค่าธรรมเนียม|fee|คงเหลือ|balance/i.test(line)) continue;
    if (/จำนวนเงิน|จำนวน|ยอดเงิน|ยอดโอน|ยอดชำระ|amount|total/i.test(line)) {
      const m = line.match(/(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/);
      if (m) {
        const val = cleanNum(m[1]);
        if (val !== null) return val;
      }
    }
  }

  // Pass 2: Number with Baht / THB unit (skip fee & balance lines)
  for (const line of lines) {
    if (/ค่าธรรมเนียม|fee|คงเหลือ|balance/i.test(line)) continue;
    const m = line.match(/(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?:บาท|บ\.|thb|฿)/i);
    if (m) {
      const val = cleanNum(m[1]);
      if (val !== null) return val;
    }
  }

  // Pass 3: Any decimal amount (XX.XX) skipping fee/balance/account/ref lines
  for (const line of lines) {
    if (/ค่าธรรมเนียม|fee|คงเหลือ|balance|เลขที่|ref|รหัส/i.test(line)) continue;
    const m = line.match(/(\d{1,3}(?:,\d{3})*\.\d{2}|\d+\.\d{2})/);
    if (m) {
      const val = cleanNum(m[1]);
      if (val !== null) return val;
    }
  }

  return null;
}

function extractDate(text: string, fallbackMs: number): string {
  // Match e.g. "2 ม.ค. 69", "02 ม.ค. 2570", "15 Jan 2027"
  const monthKeys = Object.keys(THAI_MONTH_MAP)
    .map((k) => k.replace(/\./g, '\\.?'))
    .join('|');
  const re = new RegExp(`(\\d{1,2})\\s*(${monthKeys})\\s*(\\d{2,4})`, 'i');
  const m = text.match(re);
  if (m) {
    const day = parseInt(m[1], 10);
    const rawMonth = m[2].toLowerCase().replace(/\.$/, '');
    let monthIdx: number | undefined;
    for (const [k, v] of Object.entries(THAI_MONTH_MAP)) {
      if (k.replace(/\.$/, '') === rawMonth) {
        monthIdx = v;
        break;
      }
    }
    let year = parseInt(m[3], 10);
    if (year < 100) year += year >= 50 ? 2500 - 543 : 2000;
    else if (year > 2400) year -= 543;

    if (monthIdx !== undefined && day >= 1 && day <= 31 && year >= 2020 && year <= 2040) {
      return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // Match DD/MM/YYYY or DD-MM-YYYY
  const m2 = text.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (m2) {
    const day = parseInt(m2[1], 10);
    const mon = parseInt(m2[2], 10);
    let year = parseInt(m2[3], 10);
    if (year < 100) year += year >= 50 ? 2500 - 543 : 2000;
    else if (year > 2400) year -= 543;
    if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31 && year >= 2020 && year <= 2040) {
      return `${year}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  return localISO(new Date(fallbackMs));
}

function extractCounterparty(lines: string[]): string | undefined {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/(?:ไปยัง|ผู้รับ|ถึง|ชำระให้|ร้านค้า|to)\s*[:：]?\s*(.+)/i);
    if (m && m[1].trim().length >= 2) {
      return m[1].trim().slice(0, 48);
    }
    if (/^(?:ไปยัง|ผู้รับ|ถึง|to)$/i.test(line) && lines[i + 1]) {
      const next = lines[i + 1].trim();
      if (next.length >= 2 && !/^\d[\d\s-]*$/.test(next)) return next.slice(0, 48);
    }
  }
  return undefined;
}

function detectBank(text: string): string | undefined {
  const low = text.toLowerCase();
  if (/k\s*plus|กสิกร|kasikorn|make by kbank/.test(low)) return 'KBank';
  if (/scb|ไทยพาณิชย์/.test(low)) return 'SCB';
  if (/krungthai|กรุงไทย|ktb/.test(low)) return 'KTB';
  if (/bualuang|กรุงเทพ|bbl/.test(low)) return 'BBL';
  if (/ttb|ทหารไทยธนชาต/.test(low)) return 'ttb';
  if (/krungsri|กรุงศรี|bay/.test(low)) return 'Krungsri';
  if (/mymo|ออมสิน|gsb/.test(low)) return 'GSB';
  if (/truemoney|ทรูมันนี่/.test(low)) return 'TrueMoney';
  if (/promptpay|พร้อมเพย์/.test(low)) return 'PromptPay';
  return undefined;
}

export function parseSlipText(
  rawText: string,
  fallbackTimestamp = Date.now(),
  merchantMemory?: Record<string, CategoryId>
): ParsedAutoTx {
  const norm = normalizeThaiText(rawText);
  const lines = norm
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const amount = extractAmountFromLines(lines);
  const date = extractDate(norm, fallbackTimestamp);
  const counterparty = extractCounterparty(lines);
  const bank = detectBank(norm);
  // Slips are expenses by default (matching DogSearch convention)
  const type: TxType = 'expense';
  const category = inferCategory(norm, type, counterparty, merchantMemory);
  const title = counterparty || (bank ? `สลิป ${bank}` : 'สแกนสลิป');

  return {
    type,
    amount,
    date,
    timestamp: fallbackTimestamp,
    title,
    counterparty,
    bank,
    category,
    source: 'slip',
    slipHash: computeSimpleHash(norm),
    rawText: norm,
  };
}

/**
 * Parse Thai bank push notification text (used by both Android Kotlin bridge & Web simulator/tester)
 */
export function parseBankNotification(
  titleText: string,
  bodyText: string,
  timestamp = Date.now(),
  merchantMemory?: Record<string, CategoryId>
): ParsedAutoTx | null {
  const combined = normalizeThaiText(`${titleText}\n${bodyText}`);

  // Ignore OTP, promo, login, loan spam
  if (/otp|รหัสยืนยัน|รหัสผ่าน|เข้าสู่ระบบ|login|โปรโมชั|ส่วนลด|สิทธิพิเศษ|สินเชื่อ|อนุมัติวงเงิน/i.test(combined)) {
    return null;
  }

  // Strip "ยอดคงเหลือ ..." portion before extracting transaction amount
  const stripped = combined.replace(/(?:ยอดคงเหลือ|คงเหลือ|ยอดเงินคงเหลือ|balance)[^\n]*/gi, '');
  const lines = stripped
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const amount = extractAmountFromLines(lines);
  if (!amount) return null;

  const isIncome = /เงินเข้า|รับโอน|ได้รับเงิน|โอนเข้า|เงินเดือนเข้า|received|credit|\+\s*[\d,]+/i.test(stripped);
  const isExpense = /โอนออก|ชำระเงิน|จ่ายเงิน|หักบัญชี|ถอนเงิน|ซื้อสินค้า|paid|debit|-\s*[\d,]+/i.test(stripped);
  const type: TxType = isIncome && !isExpense ? 'income' : 'expense';

  const bank = detectBank(combined);
  const counterparty = extractCounterparty(lines);
  const category = inferCategory(combined, type, counterparty, merchantMemory);
  const title = counterparty || (bank ? `${type === 'income' ? 'รับโอน' : 'จ่ายผ่าน'} ${bank}` : type === 'income' ? 'เงินเข้าบัญชี' : 'จ่ายผ่านธนาคาร');

  return {
    type,
    amount,
    date: localISO(new Date(timestamp)),
    timestamp,
    title,
    counterparty,
    bank,
    category,
    source: 'notification',
    slipHash: computeSimpleHash(`${type}|${amount}|${titleText}|${bodyText}`),
    rawText: combined,
  };
}

/**
 * 3-Layer Deduplication & Merge (inspired by DogSearch):
 * Layer 1: Exact slipHash match -> skip
 * Layer 2: Cross-source (notification + slip) within 3 minutes with same type & amount -> MERGE payee/category into existing!
 * Layer 3: Same-source duplicate within 5 seconds (or same slip imported again with same payee within 3 min) -> skip
 */
export function deduplicateAndMergeTx(
  existing: TransactionItem[],
  incoming: TransactionItem
): { action: 'insert' | 'merge' | 'duplicate'; transactions: TransactionItem[]; targetId?: string } {
  const nowMs = incoming.timestamp || Date.now();
  const THREE_MIN = 3 * 60 * 1000;
  const FIVE_SEC = 5 * 1000;

  // Layer 1: Exact hash match
  if (incoming.slipHash && existing.some((tx) => tx.slipHash === incoming.slipHash)) {
    return { action: 'duplicate', transactions: existing };
  }

  for (let i = existing.length - 1; i >= 0; i--) {
    const tx = existing[i];
    if (tx.type !== incoming.type || Math.abs(tx.amount - incoming.amount) > 0.005) continue;
    const txMs = tx.timestamp || 0;
    const diff = Math.abs(nowMs - txMs);

    // Layer 2: Cross-source merge (notification <-> slip within 3 min)
    const isCrossSource =
      (tx.source === 'notification' && incoming.source === 'slip') ||
      (tx.source === 'slip' && incoming.source === 'notification');

    if (isCrossSource && diff <= THREE_MIN) {
      const merged: TransactionItem = {
        ...tx,
        title: incoming.counterparty ? incoming.counterparty : tx.title,
        counterparty: tx.counterparty || incoming.counterparty,
        category: tx.category === 'other' && incoming.category !== 'other' ? incoming.category : tx.category,
        slipHash: tx.slipHash || incoming.slipHash,
      };
      const next = [...existing];
      next[i] = merged;
      return { action: 'merge', transactions: next, targetId: tx.id };
    }

    // Layer 3: Rapid same-source duplicate
    if (tx.source === incoming.source && diff <= FIVE_SEC) {
      return { action: 'duplicate', transactions: existing };
    }
  }

  return { action: 'insert', transactions: [...existing, incoming], targetId: incoming.id };
}
