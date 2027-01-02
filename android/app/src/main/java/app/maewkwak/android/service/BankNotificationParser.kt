package app.maewkwak.android.service

import org.json.JSONObject
import java.security.MessageDigest
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

object BankNotificationParser {
    val SUPPORTED_BANK_PACKAGES = setOf(
        "com.kasikorn.retail.mbanking.wap",   // K PLUS
        "com.kasikornbank.make",              // MAKE by KBank
        "com.scb.phone",                      // SCB EASY
        "ktbcs.netbank",                      // Krungthai NEXT
        "com.bbl.mobilebanking",              // Bangkok Bank
        "com.TMBTOUCH.PRODUCTION",            // ttb touch
        "com.krungsri.kma",                   // Krungsri KMA
        "com.gsb.mymo",                       // GSB MyMo
        "th.co.truemoney.wallet",             // TrueMoney
        "com.airpay.th",                      // ShopeePay
        "jp.naver.line.android"               // LINE (filtered to bank OA titles only)
    )

    private val LINE_BANK_TITLES = listOf(
        "kbank", "k plus", "scb", "krungthai", "bualuang", "ttb", "krungsri", "mymo", "truemoney", "line bk",
        "กสิกร", "ไทยพาณิชย์", "กรุงไทย", "กรุงเทพ", "กรุงศรี", "ออมสิน"
    )

    private val IGNORE_REGEX = Regex(
        "otp|รหัสยืนยัน|รหัสผ่าน|เข้าสู่ระบบ|login|โปรโมชั|ส่วนลด|สิทธิพิเศษ|สินเชื่อ|อนุมัติวงเงิน",
        RegexOption.IGNORE_CASE
    )
    private val BALANCE_STRIP_REGEX = Regex("(?:ยอดคงเหลือ|คงเหลือ|ยอดเงินคงเหลือ|balance)[^\\n]*", RegexOption.IGNORE_CASE)
    private val AMOUNT_UNIT_REGEX = Regex("(\\d{1,3}(?:,\\d{3})*(?:\\.\\d{1,2})?|\\d+(?:\\.\\d{1,2})?)\\s*(?:บาท|บ\\.|thb|฿)", RegexOption.IGNORE_CASE)
    private val AMOUNT_DEC_REGEX = Regex("(\\d{1,3}(?:,\\d{3})*\\.\\d{2}|\\d+\\.\\d{2})")
    private val INCOME_REGEX = Regex("เงินเข้า|รับโอน|ได้รับเงิน|โอนเข้า|เงินเดือนเข้า|received|credit|\\+\\s*[\\d,]+", RegexOption.IGNORE_CASE)
    private val EXPENSE_REGEX = Regex("โอนออก|ชำระเงิน|จ่ายเงิน|หักบัญชี|ถอนเงิน|ซื้อสินค้า|paid|debit|-\\s*[\\d,]+", RegexOption.IGNORE_CASE)
    private val PAYEE_REGEX = Regex("(?:ไปยัง|ผู้รับ|ถึง|ชำระให้|ร้านค้า|ที่|to)\\s*[:：]?\\s*(.+)", RegexOption.IGNORE_CASE)

    fun parse(packageName: String, title: String, body: String, timestampMs: Long): JSONObject? {
        if (packageName !in SUPPORTED_BANK_PACKAGES) return null
        if (packageName == "jp.naver.line.android") {
            val lowTitle = title.lowercase(Locale.ROOT)
            if (LINE_BANK_TITLES.none { lowTitle.contains(it) }) return null
        }

        val combined = normalizeThai("$title\n$body")
        if (IGNORE_REGEX.containsMatchIn(combined)) return null

        val stripped = BALANCE_STRIP_REGEX.replace(combined, "")
        val amount = extractAmount(stripped) ?: return null

        val isIncome = INCOME_REGEX.containsMatchIn(stripped)
        val isExpense = EXPENSE_REGEX.containsMatchIn(stripped)
        val type = if (isIncome && !isExpense) "income" else "expense"

        val counterparty = PAYEE_REGEX.find(stripped)?.groupValues?.getOrNull(1)?.trim()?.take(48)
        val bank = detectBank(combined)
        val category = inferCategory(combined, type, counterparty)
        val displayTitle = counterparty
            ?: if (bank != null) "${if (type == "income") "รับโอน" else "จ่ายผ่าน"} $bank"
            else if (type == "income") "เงินเข้าบัญชี" else "จ่ายผ่านธนาคาร"

        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("Asia/Bangkok")
        }

        return JSONObject().apply {
            put("type", type)
            put("amount", amount)
            put("date", sdf.format(Date(timestampMs)))
            put("timestamp", timestampMs)
            put("title", displayTitle)
            if (!counterparty.isNullOrEmpty()) put("counterparty", counterparty)
            put("category", category)
            put("source", "notification")
            put("slipHash", sha256("$type|$amount|$title|$body").take(16))
            put("rawText", combined.take(240))
        }
    }

    private fun normalizeThai(input: String): String {
        val thaiDigits = "๐๑๒๓๔๕๖๗๘๙"
        var s = input
        for (i in 0..9) {
            s = s.replace(thaiDigits[i], ('0'.code + i).toChar())
        }
        return s.replace(Regex("\u0E4D\\s*\u0E32"), "\u0E33")
    }

    private fun extractAmount(text: String): Double? {
        for (line in text.lines()) {
            if (line.contains("ค่าธรรมเนียม") || line.lowercase(Locale.ROOT).contains("fee")) continue
            AMOUNT_UNIT_REGEX.find(line)?.groupValues?.getOrNull(1)?.replace(",", "")?.toDoubleOrNull()?.let {
                if (it > 0 && it < 10_000_000) return it
            }
        }
        for (line in text.lines()) {
            if (line.contains("ค่าธรรมเนียม") || line.lowercase(Locale.ROOT).contains("fee")) continue
            AMOUNT_DEC_REGEX.find(line)?.groupValues?.getOrNull(1)?.replace(",", "")?.toDoubleOrNull()?.let {
                if (it > 0 && it < 10_000_000) return it
            }
        }
        return null
    }

    private fun detectBank(text: String): String? {
        val low = text.lowercase(Locale.ROOT)
        return when {
            low.contains("k plus") || low.contains("กสิกร") || low.contains("make") -> "KBank"
            low.contains("scb") || low.contains("ไทยพาณิชย์") -> "SCB"
            low.contains("krungthai") || low.contains("กรุงไทย") -> "KTB"
            low.contains("bualuang") || low.contains("กรุงเทพ") -> "BBL"
            low.contains("ttb") -> "ttb"
            low.contains("krungsri") || low.contains("กรุงศรี") -> "Krungsri"
            low.contains("mymo") || low.contains("ออมสิน") -> "GSB"
            low.contains("truemoney") || low.contains("ทรูมันนี่") -> "TrueMoney"
            else -> null
        }
    }

    private fun inferCategory(text: String, type: String, counterparty: String?): String {
        val hay = "${counterparty ?: ""} $text".lowercase(Locale.ROOT)
        if (type == "income") {
            return when {
                hay.contains("เงินเดือน") || hay.contains("salary") -> "salary"
                hay.contains("โบนัส") || hay.contains("bonus") || hay.contains("คืนเงิน") -> "bonus"
                else -> "freelance"
            }
        }
        val food = listOf("7-eleven", "cp all", "cafe", "coffee", "amazon", "starbucks", "grabfood", "lineman", "kfc", "อาหาร", "กาแฟ", "ข้าว", "ชา")
        val transport = listOf("bts", "mrt", "grab", "bolt", "ptt", "shell", "น้ำมัน", "ทางด่วน", "เดินทาง")
        val bills = listOf("ais", "true", "dtac", "การไฟฟ้า", "การประปา", "ค่าไฟ", "ค่าน้ำ", "ค่าเน็ต", "ค่าห้อง", "ผ่อน", "netflix")
        val health = listOf("โรงพยาบาล", "คลินิก", "ร้านยา", "boots", "watsons", "hospital", "pharmacy")
        val shopping = listOf("shopee", "lazada", "tiktok", "lotus", "big c", "makro", "tops", "central", "uniqlo", "ห้าง", "ช้อป")

        return when {
            food.any { hay.contains(it) } -> "food"
            transport.any { hay.contains(it) } -> "transport"
            bills.any { hay.contains(it) } -> "bills"
            health.any { hay.contains(it) } -> "health"
            shopping.any { hay.contains(it) } -> "shopping"
            else -> "other"
        }
    }

    private fun sha256(s: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(s.toByteArray())
        return digest.joinToString("") { "%02x".format(it) }
    }
}
