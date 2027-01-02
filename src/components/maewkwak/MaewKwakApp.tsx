import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { BillsTab } from './BillsTab';
import { computeMonth, downloadFile, formatMonthLabel, formatShortDateLabel, localISO, monthKey } from './calculations';
import { clearSavedFolderHandle, consumePwaSharedSlips, loadFolderHandle, pickSlipFolder, scanFolderForNewSlips } from './folderWatcher';
import { Header } from './Header';
import { I18N } from './i18n';
import { BillModal, DatePickerModal, IncomeModal, InstallModal, OnboardingTourModal, QuickLogModal, RemindersModal, ResetModal } from './Modals';
import { OverviewTab } from './OverviewTab';
import { getPresetData, loadState, sanitizeState, saveState } from './presets';
import { ProjectionTab } from './ProjectionTab';
import { SettingsTab } from './SettingsTab';
import { SlipScanModal } from './SlipScanModal';
import { computeSimpleHash, deduplicateAndMergeTx, inferCategory, parseBankNotification, type ParsedAutoTx } from './slipParser';
import { isAndroidNative, pushWidgetSummaryToNative, type NativeIngestPayload } from './nativeBridge';
import type { AppSettings, AppState, BillType, CategoryId, IncomeFreq, TabId, ToastMessage, TransactionItem, TxType } from './types';
import { ToastContainer } from './ui';

const ROUTE_MAP: Record<TabId, string> = {
  overview: '#/home',
  bills: '#/bills',
  projection: '#/summary',
  settings: '#/settings',
};

const HASH_TO_TAB: Record<string, TabId> = {
  '#/home': 'overview',
  '#/bills': 'bills',
  '#/summary': 'projection',
  '#/plan': 'projection',
  '#/settings': 'settings',
};

export const MaewKwakApp: React.FC = () => {
  const [state, setState] = useState<AppState>(() => getPresetData('worker'));
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modal states
  const [tourOpen, setTourOpen] = useState(false);
  const [tourAllowPreset, setTourAllowPreset] = useState(false);
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [quickLogType, setQuickLogType] = useState<TxType>('expense');
  const [quickLogCat, setQuickLogCat] = useState<CategoryId | undefined>(undefined);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [billModalOpen, setBillModalOpen] = useState(false);
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [slipScanOpen, setSlipScanOpen] = useState(false);
  const [queuedSlipFiles, setQueuedSlipFiles] = useState<File[]>([]);
  const [watchedFolderName, setWatchedFolderName] = useState<string | null>(null);
  const folderHandleRef = useRef<FileSystemDirectoryHandle | null>(null);
  const folderScanningRef = useRef(false);
  const [selectedDate, setSelectedDate] = useState<string>(() => localISO(new Date()));
  const [installOpen, setInstallOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const deferredPromptRef = useRef<{ prompt: () => Promise<void>; userChoice: Promise<unknown> } | null>(null);
  const [canNativeInstall, setCanNativeInstall] = useState(false);

  const t = I18N[state.lang] || I18N.th;

  const pushToast = useCallback((text: string, undoSnapshot?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, undoSnapshot }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, undoSnapshot ? 6000 : 2400);
  }, []);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setHydrated(true);

    const hashTab = HASH_TO_TAB[window.location.hash];
    if (hashTab) setActiveTab(hashTab);

    if (!loaded.onboardingDone) {
      setTourAllowPreset(true);
      setTourOpen(true);
    }
  }, []);

  // Persist state to localStorage + update document lang
  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
    document.documentElement.lang = state.lang;
  }, [state, hydrated]);

  // Hash navigation, scroll progress, visibility pause, Escape key, PWA install prompt
  useEffect(() => {
    const onHash = () => {
      const target = HASH_TO_TAB[window.location.hash];
      if (target) setActiveTab(target);
    };
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(maxScroll > 4 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0);
    };
    const onVis = () => document.body.classList.toggle('is-paused', document.hidden);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setQuickLogOpen(false);
      setIncomeModalOpen(false);
      setBillModalOpen(false);
      setRemindersOpen(false);
      setCalendarOpen(false);
      setSlipScanOpen(false);
      setInstallOpen(false);
      setResetOpen(false);
      if (!tourAllowPreset) setTourOpen(false);
    };
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as unknown as { prompt: () => Promise<void>; userChoice: Promise<unknown> };
      setCanNativeInstall(true);
    };

    window.addEventListener('hashchange', onHash);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    onScroll();

    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, [tourAllowPreset]);

  const switchTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      if (window.location.hash !== ROUTE_MAP[tab]) {
        try {
          window.location.hash = ROUTE_MAP[tab];
        } catch {
          // ignore
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const month = useMemo(() => computeMonth(state, state.viewYear, state.viewMonth, selectedDate), [state, selectedDate]);
  const shortDateLabel = formatShortDateLabel(selectedDate, state.viewYear, state.viewMonth, state.lang);
  const now = new Date();
  const isCurrentMonth = state.viewYear === now.getFullYear() && state.viewMonth === now.getMonth();
  const hasActiveReminders = state.reminders.some((r) => r.enabled);

  const editingTx = useMemo(() => (editingTxId ? state.transactions.find((x) => x.id === editingTxId) || null : null), [editingTxId, state.transactions]);
  const editingIncome = useMemo(() => (editingIncomeId ? state.incomes.find((x) => x.id === editingIncomeId) || null : null), [editingIncomeId, state.incomes]);
  const editingBill = useMemo(() => (editingBillId ? state.bills.find((x) => x.id === editingBillId) || null : null), [editingBillId, state.bills]);

  const sendNotification = useCallback(
    (title: string, body: string) => {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
          return;
        } catch {
          // fallback to toast
        }
      }
      pushToast(`${title} · ${body}`);
    },
    [pushToast]
  );

  const commitAutoTx = useCallback((parsed: ParsedAutoTx): 'insert' | 'merge' | 'duplicate' => {
    const prev = stateRef.current;
    const mk = parsed.date.slice(0, 7);
    const incoming: TransactionItem = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      monthKey: mk,
      type: parsed.type,
      category: parsed.category,
      title: parsed.title,
      amount: parsed.amount || 0,
      date: parsed.date,
      timestamp: parsed.timestamp,
      source: parsed.source,
      slipHash: parsed.slipHash,
      counterparty: parsed.counterparty,
    };
    const res = deduplicateAndMergeTx(prev.transactions, incoming);
    if (res.action === 'duplicate') return 'duplicate';
    const nextMem = { ...(prev.merchantCategories || {}) };
    if (parsed.counterparty && parsed.category !== 'other') {
      nextMem[parsed.counterparty.trim().toLowerCase()] = parsed.category;
    }
    const nextState: AppState = { ...prev, transactions: res.transactions, merchantCategories: nextMem };
    stateRef.current = nextState;
    setState(nextState);
    return res.action;
  }, []);

  // Sync summary to Android Home Screen Widgets whenever balance/budget changes
  useEffect(() => {
    if (!hydrated) return;
    pushWidgetSummaryToNative({
      dailyBudget: month.dailyBudget,
      todaySpent: month.todaySpent,
      dailyRemaining: month.dailyRemaining,
      totalIncome: month.totalIncome,
      totalExpense: month.totalExpense,
      balance: month.balance,
      monthLabel: formatMonthLabel(state.viewYear, state.viewMonth, state.lang),
      updatedAt: Date.now(),
    });
  }, [hydrated, month, state.viewYear, state.viewMonth, state.lang]);

  // Global Android Native JS Bridge + PWA Share Target + Web Folder Watcher + Ctrl+V Slip Image Paste
  useEffect(() => {
    if (!hydrated) return;

    const ingestPayloads = (input: NativeIngestPayload | NativeIngestPayload[]) => {
      const list = Array.isArray(input) ? input : [input];
      let inserted = 0;
      let merged = 0;
      let duplicates = 0;

      list.forEach((item) => {
        let parsed: ParsedAutoTx | null = null;
        if (item.source === 'notification' && item.body && !item.amount) {
          parsed = parseBankNotification(item.title || '', item.body, item.timestamp || Date.now(), stateRef.current.merchantCategories);
        } else if (item.amount && item.amount > 0) {
          const type: TxType = item.type === 'income' ? 'income' : 'expense';
          const ts = item.timestamp || Date.now();
          const date = item.date && /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : localISO(new Date(ts));
          const category = item.category || inferCategory(`${item.title || ''} ${item.rawText || ''}`, type, item.counterparty, stateRef.current.merchantCategories);
          parsed = {
            type,
            amount: item.amount,
            date,
            timestamp: ts,
            title: item.title || item.counterparty || (type === 'income' ? 'เงินเข้าบัญชี' : 'จ่ายผ่านธนาคาร'),
            counterparty: item.counterparty,
            category,
            source: item.source || 'notification',
            slipHash: item.slipHash || computeSimpleHash(`${type}|${item.amount}|${date}|${item.title || ''}`),
            rawText: item.rawText || '',
          };
        }
        if (!parsed || !parsed.amount) return;
        const res = commitAutoTx(parsed);
        if (res === 'insert') inserted++;
        else if (res === 'merge') merged++;
        else duplicates++;
      });

      if (inserted > 0 || merged > 0) {
        pushToast(
          stateRef.current.lang === 'en'
            ? `Auto-logged ${inserted + merged} item(s)`
            : `จดอัตโนมัติ ${inserted + merged} รายการแล้ว`
        );
      }
      return { inserted, merged, duplicates };
    };

    window.__maewkwakIngest = ingestPayloads;

    // Receive shared slip image from Android ACTION_SEND / SlipFolderScanWorker
    window.__maewkwakReceiveSharedImage = (base64DataUrl: string, filename = 'shared_slip.jpg') => {
      try {
        const parts = base64DataUrl.split(',');
        const mime = parts[0]?.match(/:(.*?);/)?.[1] || 'image/jpeg';
        const bin = atob(parts[1] || parts[0]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const file = new File([bytes], filename, { type: mime });
        setQueuedSlipFiles((prev) => [...prev, file]);
        setSlipScanOpen(true);
        return true;
      } catch {
        return false;
      }
    };

    // Consume PWA Share Target cached slips (/?shared=1)
    void consumePwaSharedSlips().then((sharedFiles) => {
      if (sharedFiles.length > 0) {
        setQueuedSlipFiles((prev) => [...prev, ...sharedFiles]);
        setSlipScanOpen(true);
        if (window.location.search.includes('shared=1')) {
          window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        }
      }
    });

    // Restore saved Web or Android slip folder name
    if (isAndroidNative()) {
      const nativeDir = window.MaewKwakNative?.getSlipFolderName?.();
      if (nativeDir) setWatchedFolderName(nativeDir);
    } else {
      void loadFolderHandle().then((h) => {
        if (h) {
          folderHandleRef.current = h;
          setWatchedFolderName(h.name);
        }
      });
    }

    // Flush queued background transactions from Android Kotlin on mount & resume
    const flushNative = () => {
      if (!window.MaewKwakNative?.flushPendingTransactions) return;
      try {
        const raw = window.MaewKwakNative.flushPendingTransactions();
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          ingestPayloads(parsed);
        }
      } catch {
        // ignore malformed bridge payload
      }
    };
    flushNative();

    // Web Folder Watcher polling (every 5s when tab visible & folder linked)
    const pollWebFolder = async () => {
      const h = folderHandleRef.current;
      if (!h || document.hidden || folderScanningRef.current) return;
      folderScanningRef.current = true;
      try {
        const { files } = await scanFolderForNewSlips(h, false);
        if (files.length > 0) {
          setQueuedSlipFiles((prev) => [...prev, ...files]);
          setSlipScanOpen(true);
        }
      } catch {
        // ignore permission prompt errors during background poll
      } finally {
        folderScanningRef.current = false;
      }
    };
    const folderTimer = !isAndroidNative() ? setInterval(() => void pollWebFolder(), 5000) : null;

    const onVisFlush = () => {
      if (!document.hidden) {
        flushNative();
        if (!isAndroidNative()) void pollWebFolder();
      }
    };
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imgs: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) imgs.push(file);
        }
      }
      if (imgs.length > 0) {
        setQueuedSlipFiles((prev) => [...prev, ...imgs]);
        setSlipScanOpen(true);
      }
    };

    document.addEventListener('visibilitychange', onVisFlush);
    window.addEventListener('paste', onPaste);
    return () => {
      if (folderTimer) clearInterval(folderTimer);
      document.removeEventListener('visibilitychange', onVisFlush);
      window.removeEventListener('paste', onPaste);
    };
  }, [hydrated, commitAutoTx, pushToast]);

  // Handlers
  const handleStepMonth = (delta: -1 | 1) => {
    setState((prev) => {
      const d = new Date(prev.viewYear, prev.viewMonth + delta, 1);
      const today = new Date();
      const isNow = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
      setSelectedDate(localISO(isNow ? today : d));
      return { ...prev, viewYear: d.getFullYear(), viewMonth: d.getMonth() };
    });
  };

  const handleSelectCalendarDate = (year: number, monthIdx: number, day: number) => {
    const d = new Date(year, monthIdx, day);
    setSelectedDate(localISO(d));
    setState((prev) => ({ ...prev, viewYear: year, viewMonth: monthIdx }));
    setCalendarOpen(false);
  };

  const handleJumpToday = () => {
    const today = new Date();
    setSelectedDate(localISO(today));
    setCalendarOpen(false);
    setState((prev) => ({ ...prev, viewYear: today.getFullYear(), viewMonth: today.getMonth() }));
    pushToast(t.toastToday);
  };

  const handleTogglePrivacy = () => {
    const next = !state.privacyMode;
    setState((prev) => ({ ...prev, privacyMode: next }));
    pushToast(next ? t.privacyHidden : t.privacyShown);
  };

  const handleOpenQuickLog = useCallback((type: TxType = 'expense', editId?: string, category?: CategoryId) => {
    setQuickLogType(type);
    setQuickLogCat(category);
    setEditingTxId(editId || null);
    setQuickLogOpen(true);
  }, []);

  const handleSubmitQuickLog = (data: { id?: string; type: TxType; category: CategoryId; title: string; amount: number; date: string }) => {
    const derivedMk = data.date && /^\d{4}-\d{2}/.test(data.date) ? data.date.slice(0, 7) : monthKey(state.viewYear, state.viewMonth);
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          transactions: prev.transactions.map((tx) =>
            tx.id === data.id
              ? { id: data.id, monthKey: derivedMk, type: data.type, category: data.category, title: data.title, amount: data.amount, date: data.date }
              : tx
          ),
        };
      }
      return {
        ...prev,
        transactions: [
          ...prev.transactions,
          { id: `tx-${Date.now()}`, monthKey: derivedMk, type: data.type, category: data.category, title: data.title, amount: data.amount, date: data.date },
        ],
      };
    });
    setQuickLogOpen(false);
    pushToast(data.id ? t.toastUpdated : t.toastSaved);
  };

  const handleDeleteTx = (id: string) => {
    const snapshot = JSON.stringify(state);
    setState((prev) => ({ ...prev, transactions: prev.transactions.filter((tx) => tx.id !== id) }));
    pushToast(state.lang === 'en' ? 'Deleted' : 'ลบแล้ว', snapshot);
  };

  const handleToggleBillPaid = (id: string) => {
    const mk = month.mk;
    const wasPaid = Boolean(state.paidBillsByMonth[mk]?.[id]);
    const next = !wasPaid;
    setState((prev) => ({
      ...prev,
      paidBillsByMonth: {
        ...prev.paidBillsByMonth,
        [mk]: { ...(prev.paidBillsByMonth[mk] || {}), [id]: next },
      },
    }));
    if (next) {
      try {
        confetti({ particleCount: 36, spread: 55, origin: { y: 0.72 }, colors: ['#FF9501', '#FFED6F', '#437C37', '#C70B24'] });
      } catch {
        // ignore
      }
    }
  };

  const handleSubmitBill = (data: { id?: string; name: string; amount: number; type: BillType; totalMonths: number; paidBeforeBase: number }) => {
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          bills: prev.bills.map((b) => (b.id === data.id ? { ...data, id: data.id } : b)),
        };
      }
      return { ...prev, bills: [...prev.bills, { ...data, id: `bill-${Date.now()}` }] };
    });
    setBillModalOpen(false);
    pushToast(t.toastSaved);
  };

  const handleDeleteBill = (id: string) => {
    const snapshot = JSON.stringify(state);
    setState((prev) => {
      const nextPaid: Record<string, Record<string, boolean>> = {};
      Object.entries(prev.paidBillsByMonth).forEach(([mk, map]) => {
        const copy = { ...map };
        delete copy[id];
        nextPaid[mk] = copy;
      });
      return { ...prev, bills: prev.bills.filter((b) => b.id !== id), paidBillsByMonth: nextPaid };
    });
    pushToast(state.lang === 'en' ? 'Deleted' : 'ลบแล้ว', snapshot);
  };

  const handleSubmitIncome = (data: { id?: string; name: string; amount: number; freq: IncomeFreq }) => {
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          incomes: prev.incomes.map((inc) => (inc.id === data.id ? { id: data.id, name: data.name, amount: data.amount, freq: data.freq } : inc)),
        };
      }
      return { ...prev, incomes: [...prev.incomes, { id: `inc-${Date.now()}`, name: data.name, amount: data.amount, freq: data.freq }] };
    });
    setIncomeModalOpen(false);
    setEditingIncomeId(null);
    pushToast(data.id ? t.toastUpdated : t.toastIncomeAdded);
  };

  const handleDeleteIncome = (id: string) => {
    const snapshot = JSON.stringify(state);
    setState((prev) => ({ ...prev, incomes: prev.incomes.filter((i) => i.id !== id) }));
    pushToast(state.lang === 'en' ? 'Deleted' : 'ลบแล้ว', snapshot);
  };

  const handleSaveSettings = (settings: AppSettings) => {
    setState((prev) => ({ ...prev, settings }));
    pushToast(t.toastSaved);
  };

  const handleExportCsv = () => {
    const lines = [
      '\uFEFFType,Category,Title,Amount,Date',
      `Summary,income,Total Income,${month.totalIncome.toFixed(2)},${month.mk}`,
      `Summary,expense,Total Expenses,${month.totalExpense.toFixed(2)},${month.mk}`,
      `Summary,balance,Remaining Balance,${month.balance.toFixed(2)},${month.mk}`,
    ];
    state.transactions
      .filter((tx) => tx.monthKey === month.mk)
      .forEach((tx) => lines.push(`${tx.type},${tx.category},"${tx.title.replace(/"/g, '""')}",${tx.amount.toFixed(2)},${tx.date}`));
    downloadFile(`maewkwak_${month.mk}.csv`, lines.join('\n'), 'text/csv;charset=utf-8;');
    pushToast(t.toastCsvDone);
  };

  const handleExportJson = () => {
    downloadFile('maewkwak-backup.json', JSON.stringify(state, null, 2), 'application/json');
    pushToast(t.toastJsonDone);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') {
          pushToast(t.toastJsonInvalid);
          return;
        }
        setState(sanitizeState(parsed));
        pushToast(t.toastJsonImported);
      } catch {
        pushToast(t.toastJsonErr);
      }
    };
    reader.readAsText(file);
  };

  const handleExportIcs = () => {
    const active = state.reminders.filter((r) => r.enabled);
    if (active.length === 0) {
      pushToast(t.toastIcsEmpty);
      return;
    }
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MaewKwak//TH'];
    active.forEach((r, idx) => {
      const [hh, mm] = r.time.split(':');
      lines.push(
        'BEGIN:VEVENT',
        `UID:maewkwak-${idx}-${Date.now()}@local`,
        `DTSTAMP:${ymd}T000000Z`,
        `DTSTART:${ymd}T${hh}${mm}00`,
        `DTEND:${ymd}T${hh}${mm}00`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:${t.brand}: ${r.label}`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${r.label}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    downloadFile('maewkwak-reminders.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8;');
    pushToast(t.toastIcsDone);
  };

  const handleConfirmReset = () => {
    const curLang = state.lang;
    setState({ ...getPresetData('blank'), lang: curLang, onboardingDone: false });
    setResetOpen(false);
    switchTab('overview');
    setTourAllowPreset(true);
    setTourOpen(true);
    pushToast(curLang === 'en' ? 'Reset complete' : 'ล้างข้อมูลเรียบร้อย พร้อมเริ่มใหม่');
  };

  return (
    <>
      <div className="app-shell flex flex-col">
        <Header
          t={t}
          lang={state.lang}
          shortDateLabel={shortDateLabel}
          showDateInHeader={activeTab !== 'overview'}
          isCurrentMonth={isCurrentMonth}
          hasActiveReminders={hasActiveReminders}
          scrollProgress={scrollProgress}
          onPrevMonth={() => handleStepMonth(-1)}
          onNextMonth={() => handleStepMonth(1)}
          onOpenCalendar={() => setCalendarOpen(true)}
          onOpenTour={() => {
            setTourAllowPreset(false);
            setTourOpen(true);
          }}
          onOpenReminders={() => setRemindersOpen(true)}
          onOpenInstall={() => setInstallOpen(true)}
        />

        <main className="flex-1 px-4 pt-4 pb-36 space-y-6">
          {activeTab === 'overview' && (
            <OverviewTab
              state={state}
              month={month}
              shortDateLabel={shortDateLabel}
              isCurrentMonth={isCurrentMonth}
              t={t}
              onTogglePrivacy={handleTogglePrivacy}
              onPrevMonth={() => handleStepMonth(-1)}
              onNextMonth={() => handleStepMonth(1)}
              onOpenCalendar={() => setCalendarOpen(true)}
              onSwitchTab={switchTab}
              onOpenQuickLog={handleOpenQuickLog}
              onOpenSlipScan={() => setSlipScanOpen(true)}
              onDeleteTx={handleDeleteTx}
            />
          )}
          {activeTab === 'bills' && (
            <BillsTab
              state={state}
              month={month}
              t={t}
              onOpenAddBill={() => {
                setEditingBillId(null);
                setBillModalOpen(true);
              }}
              onEditBill={(id) => {
                setEditingBillId(id);
                setBillModalOpen(true);
              }}
              onDeleteBill={handleDeleteBill}
              onToggleBillPaid={handleToggleBillPaid}
            />
          )}
          {activeTab === 'projection' && (
            <ProjectionTab
              state={state}
              month={month}
              t={t}
              onChangeHorizon={(h) => setState((prev) => ({ ...prev, horizon: h }))}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              state={state}
              t={t}
              onOpenAddIncome={() => {
                setEditingIncomeId(null);
                setIncomeModalOpen(true);
              }}
              onEditIncome={(id) => {
                setEditingIncomeId(id);
                setIncomeModalOpen(true);
              }}
              onDeleteIncome={handleDeleteIncome}
              onSaveSettings={handleSaveSettings}
              onChangeLang={(lang) => setState((prev) => ({ ...prev, lang }))}
              onOpenSlipScan={() => setSlipScanOpen(true)}
              watchedFolderName={watchedFolderName}
              onPickSlipFolder={async () => {
                if (isAndroidNative()) {
                  window.MaewKwakNative?.pickSlipFolder?.();
                  return;
                }
                try {
                  const h = await pickSlipFolder();
                  if (h) {
                    folderHandleRef.current = h;
                    setWatchedFolderName(h.name);
                    pushToast(state.lang === 'en' ? `Watching ${h.name}` : `เริ่มเฝ้าโฟลเดอร์ ${h.name} แล้ว`);
                  } else {
                    pushToast(state.lang === 'en' ? 'Browser does not support folder watcher' : 'เบราว์เซอร์นี้ไม่รองรับการเฝ้าโฟลเดอร์ (ใช้บน Chrome/Edge คอม หรือแอป Android)');
                  }
                } catch {
                  // user cancelled picker
                }
              }}
              onScanFolderNow={async () => {
                if (isAndroidNative()) {
                  window.MaewKwakNative?.scanSlipFolderNow?.();
                  pushToast(state.lang === 'en' ? 'Scanning slip folder...' : 'กำลังสแกนโฟลเดอร์สลิป...');
                  return;
                }
                const h = folderHandleRef.current;
                if (!h) return;
                const { files } = await scanFolderForNewSlips(h, false);
                if (files.length > 0) {
                  setQueuedSlipFiles((prev) => [...prev, ...files]);
                  setSlipScanOpen(true);
                } else {
                  pushToast(state.lang === 'en' ? 'No new slips found' : 'ยังไม่มีสลิปใหม่ในโฟลเดอร์');
                }
              }}
              onClearSlipFolder={async () => {
                await clearSavedFolderHandle();
                folderHandleRef.current = null;
                setWatchedFolderName(null);
                pushToast(state.lang === 'en' ? 'Stopped watching folder' : 'หยุดเฝ้าโฟลเดอร์แล้ว');
              }}
              onExportCsv={handleExportCsv}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onReplayTour={() => {
                setTourAllowPreset(false);
                setTourOpen(true);
              }}
              onOpenReset={() => setResetOpen(true)}
            />
          )}
        </main>

        {/* Bottom Navigation Dock */}
        <nav
          className="bottom-dock fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[436px] md:max-w-[476px] z-40 px-2.5 pt-2"
          role="tablist"
        >
          <div className="grid grid-cols-5 items-end">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => switchTab('overview')}
              className={`dock-item flex flex-col items-center gap-1 py-1 ${activeTab === 'overview' ? 'active' : ''}`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              </svg>
              <span className="text-[10px] font-bold">{t.navHome}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'bills'}
              onClick={() => switchTab('bills')}
              className={`dock-item flex flex-col items-center gap-1 py-1 ${activeTab === 'bills' ? 'active' : ''}`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="3" />
                <path d="M9 14l2 2 4-4" />
              </svg>
              <span className="text-[10px] font-bold">{t.navBills}</span>
            </button>

            <div className="flex justify-center -mt-6">
              <button
                type="button"
                onClick={() => handleOpenQuickLog('expense')}
                className="fab-btn shimmer-btn w-14 h-14 rounded-full text-white flex items-center justify-center"
                aria-label="Add transaction"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projection'}
              onClick={() => switchTab('projection')}
              className={`dock-item flex flex-col items-center gap-1 py-1 ${activeTab === 'projection' ? 'active' : ''}`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
              <span className="text-[10px] font-bold">{t.navSummary}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'settings'}
              onClick={() => switchTab('settings')}
              className={`dock-item flex flex-col items-center gap-1 py-1 ${activeTab === 'settings' ? 'active' : ''}`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              <span className="text-[10px] font-bold">{t.navSettings}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Modals */}
      <OnboardingTourModal
        open={tourOpen}
        allowPresetApply={tourAllowPreset}
        t={t}
        onFinish={(preset) => {
          setState((prev) => ({
            ...(preset ? getPresetData(preset) : prev),
            lang: prev.lang,
            onboardingDone: true,
          }));
          setTourOpen(false);
        }}
      />

      <QuickLogModal
        open={quickLogOpen}
        initialType={quickLogType}
        initialCategory={quickLogCat}
        editingTx={editingTx}
        defaultDate={selectedDate}
        lang={state.lang}
        t={t}
        onClose={() => setQuickLogOpen(false)}
        onSubmit={handleSubmitQuickLog}
      />

      <DatePickerModal
        open={calendarOpen}
        viewYear={state.viewYear}
        viewMonth={state.viewMonth}
        selectedDate={selectedDate}
        lang={state.lang}
        onClose={() => setCalendarOpen(false)}
        onSelectDate={handleSelectCalendarDate}
        onJumpToday={handleJumpToday}
      />

      <SlipScanModal
        open={slipScanOpen}
        initialFiles={queuedSlipFiles}
        autoSaveSlip={state.settings.autoSaveSlip !== false}
        merchantMemory={state.merchantCategories}
        lang={state.lang}
        onClose={() => setSlipScanOpen(false)}
        onConsumeInitialFiles={() => setQueuedSlipFiles([])}
        onCommitAutoTx={commitAutoTx}
      />

      <IncomeModal
        open={incomeModalOpen}
        editingIncome={editingIncome}
        lang={state.lang}
        t={t}
        onClose={() => {
          setIncomeModalOpen(false);
          setEditingIncomeId(null);
        }}
        onSubmit={handleSubmitIncome}
      />

      <BillModal
        open={billModalOpen}
        editingBill={editingBill}
        lang={state.lang}
        t={t}
        onClose={() => setBillModalOpen(false)}
        onSubmit={handleSubmitBill}
      />

      <RemindersModal
        open={remindersOpen}
        reminders={state.reminders}
        lang={state.lang}
        t={t}
        onClose={() => setRemindersOpen(false)}
        onRequestNotif={async () => {
          if (!('Notification' in window)) {
            pushToast(t.toastNotifFallback);
            return;
          }
          try {
            const perm = await Notification.requestPermission();
            pushToast(perm === 'granted' ? t.toastNotifOn : t.toastNotifFallback);
          } catch {
            pushToast(t.toastNotifFallback);
          }
        }}
        onTestNotif={() => sendNotification(t.brand, t.toastTestNotif)}
        onExportIcs={handleExportIcs}
        onToggleReminder={(id) =>
          setState((prev) => ({
            ...prev,
            reminders: prev.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
          }))
        }
        onDeleteReminder={(id) => {
          const snapshot = JSON.stringify(state);
          setState((prev) => ({ ...prev, reminders: prev.reminders.filter((r) => r.id !== id) }));
          pushToast(state.lang === 'en' ? 'Deleted' : 'ลบแล้ว', snapshot);
        }}
        onAddReminder={(time, label) => {
          setState((prev) => ({ ...prev, reminders: [...prev.reminders, { id: `rem-${Date.now()}`, time, label, enabled: true }] }));
          pushToast(t.toastRemAdded);
        }}
      />

      <InstallModal
        open={installOpen}
        canNativeInstall={canNativeInstall}
        lang={state.lang}
        t={t}
        onClose={() => setInstallOpen(false)}
        onNativeInstall={async () => {
          if (!deferredPromptRef.current) return;
          await deferredPromptRef.current.prompt();
          await deferredPromptRef.current.userChoice;
          deferredPromptRef.current = null;
          setCanNativeInstall(false);
        }}
        onToast={(msg) => pushToast(msg)}
      />

      <ResetModal open={resetOpen} t={t} onClose={() => setResetOpen(false)} onConfirm={handleConfirmReset} />

      <ToastContainer
        toasts={toasts}
        undoLabel={state.lang === 'en' ? 'Undo' : 'เลิกทำ'}
        onUndo={(toast) => {
          if (!toast.undoSnapshot) return;
          try {
            setState(sanitizeState(JSON.parse(toast.undoSnapshot)));
          } catch {
            // ignore
          }
          setToasts((prev) => prev.filter((item) => item.id !== toast.id));
        }}
      />
    </>
  );
};
