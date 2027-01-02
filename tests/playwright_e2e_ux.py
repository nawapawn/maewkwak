"""
Comprehensive Playwright E2E + UX/UI Audit Suite for MaewKwak.
Tests all functional flows, responsive layouts (375x812 mobile & 1280x800 desktop),
touch targets, overlaps, dropdown portal behavior, bottom-sheet handle dismissal,
and captures screenshots for visual UX/UI inspection.
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = os.environ.get("MAEWKWAK_URL", "http://127.0.0.1:4321/")
OUT_DIR = Path(__file__).parent / "screenshots"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def check_layout_metrics(page, label: str, findings: list):
    metrics = page.evaluate("""() => {
      const vw = window.innerWidth;
      const docW = document.documentElement.scrollWidth;
      const overflow = docW - vw;

      // Check top header row children overlap
      const headerRow = document.querySelector('header > div');
      let headerOverlap = false;
      if (headerRow && headerRow.children.length >= 2) {
        const left = headerRow.children[0]?.getBoundingClientRect();
        const right = headerRow.children[1]?.getBoundingClientRect();
        if (left && right && left.right > right.left + 1) {
          headerOverlap = { leftRight: Math.round(left.right), rightLeft: Math.round(right.left) };
        }
      }

      // Check icon-only buttons missing aria-label
      const missingLabels = [];
      document.querySelectorAll('button').forEach((btn) => {
        const r = btn.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        const text = (btn.innerText || '').trim();
        const aria = btn.getAttribute('aria-label') || btn.getAttribute('title') || '';
        if (!text && !aria) missingLabels.push(btn.outerHTML.slice(0, 80));
      });

      // Check small touch targets (< 36px min dimension on mobile)
      const smallTargets = [];
      if (vw <= 430) {
        document.querySelectorAll('button, a, input[type="checkbox"]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          if (r.height < 30 || r.width < 30) {
            smallTargets.push({
              tag: el.tagName,
              text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 24),
              w: Math.round(r.width),
              h: Math.round(r.height),
            });
          }
        });
      }

      return { vw, docW, overflow, headerOverlap, missingLabels, smallTargets };
    }""")

    if metrics["overflow"] > 1:
        findings.append(f"[FAIL][{label}] Horizontal overflow: scrollWidth={metrics['docW']} > vw={metrics['vw']}")
    if metrics["headerOverlap"]:
        findings.append(f"[FAIL][{label}] Header overlap: {metrics['headerOverlap']}")
    if metrics["missingLabels"]:
        findings.append(f"[FAIL][{label}] Icon buttons missing aria-label: {metrics['missingLabels']}")
    if metrics["smallTargets"]:
        findings.append(f"[WARN][{label}] Small touch targets (<30px): {metrics['smallTargets'][:6]}")


def run_suite():
    console_errors = []
    page_errors = []
    findings = []
    assertions = []

    def assert_ok(cond: bool, msg: str):
        if cond:
            assertions.append(f"PASS: {msg}")
        else:
            assertions.append(f"FAIL: {msg}")
            findings.append(f"[FAIL] {msg}")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # ==================== 1. MOBILE FLOW (375x812) ====================
        ctx = browser.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=2)
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        page.goto(BASE_URL, wait_until="networkidle")
        page.evaluate("localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(350)

        # 1a. Onboarding 3 steps
        assert_ok(page.locator('[role="dialog"]').is_visible(), "Onboarding modal opens on first visit")
        page.screenshot(path=str(OUT_DIR / "01_mobile_onboarding.png"))
        page.get_by_role("button", name="ถัดไป").click()
        page.wait_for_timeout(150)
        page.get_by_role("button", name="ถัดไป").click()
        page.wait_for_timeout(150)
        page.get_by_role("button", name="เริ่มใช้งานเลย").click()
        page.wait_for_timeout(300)
        assert_ok(not page.locator('[role="dialog"]').is_visible(), "Onboarding closes after 3 steps")

        # 1b. Home initial state
        balance_text = page.locator("#kpi-free-total").inner_text().strip()
        assert_ok("20,000" in balance_text, f"Initial balance is 20,000 ฿ (got: {balance_text})")
        check_layout_metrics(page, "mobile-home-initial", findings)

        # 1c. Quick Log Expense (auto-fill title when note blank)
        page.get_by_role("button", name="จดรายจ่าย").click()
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT_DIR / "02_mobile_quicklog.png"))
        page.get_by_role("button", name="+50", exact=True).click()
        page.get_by_role("button", name="+100", exact=True).click()
        page.get_by_role("button", name="บันทึก").click()
        page.wait_for_timeout(250)
        balance_after_exp = page.locator("#kpi-free-total").inner_text().strip()
        assert_ok("19,850" in balance_after_exp, f"Balance after 150฿ expense is 19,850 ฿ (got: {balance_after_exp})")
        hero_text = page.locator(".hero-card").inner_text()
        assert_ok("เหลือวันนี้" in hero_text and "100 ฿" in hero_text and "เหลืองบเดือนนี้" not in hero_text,
                  "Hero shows prominent daily remaining only (100 ฿)")

        # 1d. Quick Log Income
        page.get_by_role("button", name="จดรายรับ").click()
        page.wait_for_timeout(200)
        page.locator('[role="dialog"] input[type="number"]').fill("500")
        page.locator('[role="dialog"] input[type="text"]').fill("ขายของ")
        page.get_by_role("button", name="บันทึก").click()
        page.wait_for_timeout(250)
        balance_after_inc = page.locator("#kpi-free-total").inner_text().strip()
        assert_ok("20,350" in balance_after_inc, f"Balance after +500฿ income is 20,350 ฿ (got: {balance_after_inc})")

        # 1e. Privacy Mode toggle
        page.get_by_role("button", name="Toggle balance privacy").click()
        page.wait_for_timeout(150)
        assert_ok("•••••" in page.locator("#kpi-free-total").inner_text(), "Privacy mode masks balance")
        page.get_by_role("button", name="Toggle balance privacy").click()
        page.wait_for_timeout(150)

        # 1f. Search & Delete + Undo
        page.locator('input[type="search"]').fill("ขายของ")
        page.wait_for_timeout(150)
        assert_ok(page.locator(".tx-row").count() == 1, "Search filters to 1 matching transaction")
        page.locator('input[type="search"]').fill("")
        page.wait_for_timeout(150)
        page.screenshot(path=str(OUT_DIR / "03_mobile_home.png"), full_page=True)
        check_layout_metrics(page, "mobile-home-populated", findings)

        # 1g. Bills tab: mark paid & verify installment net/paid/remaining
        page.get_by_role("tab", name="บิลประจำ").click()
        page.wait_for_timeout(300)
        unpaid_btns = page.get_by_role("button", name="ยังไม่จ่าย")
        assert_ok(unpaid_btns.count() >= 3, f"At least 3 unpaid bills initially (got: {unpaid_btns.count()})")
        unpaid_btns.first.click()
        page.wait_for_timeout(300)
        bills_text = page.locator("#tab-bills").inner_text()
        assert_ok("ยอดสุทธิรวม" in bills_text and "จ่ายไปแล้ว" in bills_text and "9,000 ฿" in bills_text,
                  "Installment summary shows ยอดสุทธิรวม / จ่ายไปแล้ว / 9,000 ฿")
        page.screenshot(path=str(OUT_DIR / "04_mobile_bills.png"), full_page=True)
        check_layout_metrics(page, "mobile-bills", findings)

        # 1h. Summary tab
        page.get_by_role("tab", name="สรุป").click()
        page.wait_for_timeout(450)
        summary_text = page.locator("#tab-projection").inner_text()
        assert_ok("20,500 ฿" in summary_text and "4,650 ฿" in summary_text and "15,850 ฿" in summary_text,
                  "Summary KPIs match 20,500 / 4,650 / 15,850")
        assert_ok(page.locator("#tab-projection canvas").count() == 2, "Summary renders both Doughnut and Bar charts")
        page.screenshot(path=str(OUT_DIR / "05_mobile_summary.png"), full_page=True)
        check_layout_metrics(page, "mobile-summary", findings)

        # 1i. Settings tab: no presets, edit income, dropdown portal scroll + drag handle tap-to-close
        page.get_by_role("tab", name="ตั้งค่า").click()
        page.wait_for_timeout(300)
        settings_text = page.locator("#tab-settings").inner_text()
        assert_ok("เลือกชุดข้อมูลเริ่มต้น" not in settings_text, "Starter presets section is removed from Settings")
        page.screenshot(path=str(OUT_DIR / "06_mobile_settings.png"), full_page=True)
        check_layout_metrics(page, "mobile-settings", findings)

        # Edit recurring income + test dropdown portal doesn't scroll sheet-panel + handle tap closes modal
        page.locator("#tab-settings").get_by_role("button", name="แก้ไข").first.click()
        page.wait_for_timeout(250)
        sheet_scroll_before = page.locator(".sheet-panel").evaluate("el => el.scrollTop")
        page.locator('[role="dialog"] .mk-select-trigger').click()
        page.wait_for_timeout(200)
        assert_ok(page.locator("body > .mk-select-menu").is_visible(), "CustomSelect renders in body portal")
        sheet_scroll_after = page.locator(".sheet-panel").evaluate("el => el.scrollTop")
        assert_ok(sheet_scroll_before == sheet_scroll_after, "Opening dropdown does NOT scroll/shift sheet-panel")
        page.screenshot(path=str(OUT_DIR / "07_mobile_dropdown_portal.png"))

        # Select option and edit amount
        page.locator("body > .mk-select-menu button").first.click()
        page.wait_for_timeout(150)
        # Tap handle bar to close
        page.locator(".sheet-handle-btn").click()
        page.wait_for_timeout(200)
        assert_ok(not page.locator('[role="dialog"]').is_visible(), "Tapping top handle bar closes ModalSheet")

        # Edit income & save
        page.locator("#tab-settings").get_by_role("button", name="แก้ไข").first.click()
        page.wait_for_timeout(200)
        page.locator('[role="dialog"] input[type="number"]').fill("22000")
        page.get_by_role("dialog").get_by_role("button", name="บันทึก").click()
        page.wait_for_timeout(250)
        assert_ok("22,000 ฿" in page.locator("#tab-settings").inner_text(), "Editing recurring income updates amount to 22,000 ฿")

        # 1j. Calendar Date Picker (Day / Month / Year)
        page.get_by_role("button", name="เปิดปฏิทินเลือกวันที่ เดือน ปี").click()
        page.wait_for_timeout(200)
        assert_ok(page.locator('[role="dialog"]').is_visible(), "Calendar picker opens when tapping header date")
        page.get_by_role("dialog").get_by_role("button", name="ม.ค. 2570").click()
        page.wait_for_timeout(150)
        page.get_by_role("dialog").get_by_role("button", name="เม.ย.", exact=True).click()
        page.wait_for_timeout(150)
        page.get_by_role("dialog").get_by_role("button", name="13", exact=True).click()
        page.wait_for_timeout(250)
        header_txt = page.locator("header").inner_text()
        assert_ok("13 เม.ย. 2570" in header_txt,
                  f"Calendar picker updates date to 13 เม.ย. 2570 (got: {header_txt.replace(chr(10), ' ')})")
        # Jump back to today
        page.get_by_role("button", name="เปิดปฏิทินเลือกวันที่ เดือน ปี").click()
        page.wait_for_timeout(150)
        page.get_by_role("dialog").get_by_role("button", name="กลับไปวันนี้").click()
        page.wait_for_timeout(200)

        # 1k. Language toggle TH -> EN -> TH (inside Settings)
        page.get_by_role("button", name="English (EN)", exact=True).click()
        page.wait_for_timeout(200)
        assert_ok("Language" in page.locator("#tab-settings").inner_text(), "Language switch to EN works")
        page.get_by_role("button", name="ไทย (TH)", exact=True).click()
        page.wait_for_timeout(200)

        # 1l. Test Auto-Logging: Slip Scan modal + Bank Noti parser + Android JS Bridge + Dedup
        page.get_by_role("tab", name="หน้าหลัก").click()
        page.wait_for_timeout(250)
        page.get_by_role("button", name="สแกนสลิป").click()
        page.wait_for_timeout(250)
        page.get_by_role("button", name="ทดสอบแจ้งเตือนธนาคาร").click()
        page.wait_for_timeout(150)
        page.get_by_role("button", name="K PLUS · โอนออก 185 ฿").click()
        page.wait_for_timeout(250)
        assert_ok("จดให้อัตโนมัติแล้ว" in page.locator('[role="dialog"]').inner_text(), "Bank notification parser auto-logs K PLUS 185 ฿")
        # Clicking same notification again should deduplicate
        page.get_by_role("button", name="K PLUS · โอนออก 185 ฿").click()
        page.wait_for_timeout(200)
        assert_ok("ข้ามรายการซ้ำ" in page.locator('[role="dialog"]').inner_text(), "Duplicate notification is skipped by dedup engine")
        page.locator(".sheet-handle-btn").click()
        page.wait_for_timeout(200)

        # Test Android Native JS Bridge (window.__maewkwakIngest) + Cross-source merge
        bridge_res = page.evaluate("""() => {
          return window.__maewkwakIngest({
            type: 'expense',
            amount: 185,
            title: 'ร้านกาแฟอเมซอน สาขาสยาม',
            counterparty: 'ร้านกาแฟอเมซอน สาขาสยาม',
            category: 'food',
            source: 'slip',
            timestamp: Date.now()
          });
        }""")
        assert_ok(bridge_res and bridge_res.get("merged") == 1, f"Cross-source slip merges with bank notification within 3 min (got: {bridge_res})")

        # Test Share Target bridge (__maewkwakReceiveSharedImage) & PWA manifest
        has_share_bridge = page.evaluate("() => typeof window.__maewkwakReceiveSharedImage === 'function'")
        assert_ok(has_share_bridge, "Android/PWA shared image receiver bridge is registered")
        manifest_ok = page.evaluate("""async () => {
          const res = await fetch('/manifest.webmanifest');
          if (!res.ok) return false;
          const j = await res.json();
          return Boolean(j.share_target && j.share_target.action === '/share-target');
        }""")
        assert_ok(manifest_ok, "PWA manifest.webmanifest exposes share_target /share-target")

        # Verify Folder Watcher UI in Settings
        page.get_by_role("tab", name="ตั้งค่า").click()
        page.wait_for_timeout(200)
        assert_ok("เฝ้าโฟลเดอร์สลิปอัตโนมัติ" in page.locator("#tab-settings").inner_text(), "Slip Folder Watcher card is visible in Settings")

        ctx.close()

        # ==================== 2. DESKTOP FLOW (1280x800) ====================
        dctx = browser.new_context(viewport={"width": 1280, "height": 800})
        dpage = dctx.new_page()
        dpage.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        dpage.on("pageerror", lambda e: page_errors.append(str(e)))

        dpage.goto(BASE_URL, wait_until="networkidle")
        dpage.evaluate("""() => {
          localStorage.setItem('maewkwak_local_v2', JSON.stringify({
            lang: 'th', privacyMode: false, onboardingDone: true,
            baseYear: 2027, baseMonth: 0, viewYear: 2027, viewMonth: 0, horizon: 6,
            incomes: [{ id: 'inc-1', name: 'เงินเดือน', amount: 25000, freq: 'monthly' }],
            settings: { monthlyBudget: 12000 },
            bills: [
              { id: 'b1', name: 'ค่าที่พัก', amount: 4500, type: 'ongoing', totalMonths: 0, paidBeforeBase: 0 },
              { id: 'b2', name: 'ค่าผ่อนมือถือ', amount: 750, type: 'installment', totalMonths: 12, paidBeforeBase: 6 }
            ],
            paidBillsByMonth: { '2027-01': { b1: true } },
            transactions: [
              { id: 't1', monthKey: '2027-01', type: 'expense', category: 'food', title: 'ข้าวมันไก่ + กาแฟ', amount: 145, date: '2027-01-02' },
              { id: 't2', monthKey: '2027-01', type: 'expense', category: 'transport', title: 'BTS', amount: 88, date: '2027-01-02' },
              { id: 't3', monthKey: '2027-01', type: 'income', category: 'freelance', title: 'ออกแบบโลโก้', amount: 2500, date: '2027-01-01' }
            ],
            reminders: [{ id: 'r1', time: '19:00', label: 'จดรายจ่ายวันนี้', enabled: true }]
          }));
        }""")
        dpage.reload(wait_until="networkidle")
        dpage.wait_for_timeout(350)
        check_layout_metrics(dpage, "desktop-home", findings)
        dpage.screenshot(path=str(OUT_DIR / "08_desktop_home.png"))

        dpage.get_by_role("tab", name="สรุป").click()
        dpage.wait_for_timeout(450)
        check_layout_metrics(dpage, "desktop-summary", findings)
        dpage.screenshot(path=str(OUT_DIR / "09_desktop_summary.png"))

        dctx.close()
        browser.close()

    assert_ok(len(console_errors) == 0, f"Zero console errors (got {len(console_errors)}: {console_errors})")
    assert_ok(len(page_errors) == 0, f"Zero uncaught page errors (got {len(page_errors)}: {page_errors})")

    report = {
        "assertions": assertions,
        "findings": findings,
        "console_errors": console_errors,
        "page_errors": page_errors,
        "screenshots": sorted([str(x) for x in OUT_DIR.glob("*.png")]),
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    has_fail = any(f.startswith("[FAIL]") for f in findings)
    sys.exit(1 if has_fail else 0)


if __name__ == "__main__":
    run_suite()
