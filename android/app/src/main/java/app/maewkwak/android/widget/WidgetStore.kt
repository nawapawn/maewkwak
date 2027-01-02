package app.maewkwak.android.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import org.json.JSONObject
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

data class WidgetSummary(
    val dailyBudget: Double,
    val todaySpent: Double,
    val dailyRemaining: Double,
    val totalIncome: Double,
    val totalExpense: Double,
    val balance: Double,
    val monthLabel: String,
    val updatedAt: Long,
    val dateKey: String
)

object WidgetStore {
    private const val PREFS = "maewkwak_widget_summary"
    private const val KEY_JSON = "summary_json"
    private const val KEY_DATE = "summary_date"

    private fun todayKey(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("Asia/Bangkok")
        }
        return sdf.format(Date())
    }

    fun saveAndRefresh(context: Context, jsonStr: String) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(KEY_JSON, jsonStr)
            .putString(KEY_DATE, todayKey())
            .apply()
        refreshAllWidgets(context)
    }

    fun load(context: Context): WidgetSummary {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_JSON, null)
        val savedDate = prefs.getString(KEY_DATE, "") ?: ""
        val isNewDay = savedDate.isNotEmpty() && savedDate != todayKey()

        if (raw.isNullOrBlank()) {
            return WidgetSummary(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, "เดือนนี้", 0L, todayKey())
        }
        return try {
            val j = JSONObject(raw)
            val dailyBudget = j.optDouble("dailyBudget", 0.0)
            val todaySpent = if (isNewDay) 0.0 else j.optDouble("todaySpent", 0.0)
            val dailyRemaining = if (isNewDay) dailyBudget else j.optDouble("dailyRemaining", 0.0)
            WidgetSummary(
                dailyBudget = dailyBudget,
                todaySpent = todaySpent,
                dailyRemaining = dailyRemaining,
                totalIncome = j.optDouble("totalIncome", 0.0),
                totalExpense = j.optDouble("totalExpense", 0.0),
                balance = j.optDouble("balance", 0.0),
                monthLabel = j.optString("monthLabel", "เดือนนี้"),
                updatedAt = j.optLong("updatedAt", 0L),
                dateKey = savedDate
            )
        } catch (_: Exception) {
            WidgetSummary(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, "เดือนนี้", 0L, todayKey())
        }
    }

    fun formatBaht(value: Double): String {
        val nf = NumberFormat.getNumberInstance(Locale("th", "TH")).apply {
            maximumFractionDigits = if (Math.abs(value % 1.0) > 0.004) 2 else 0
            minimumFractionDigits = 0
        }
        return "${nf.format(value)} ฿"
    }

    fun refreshAllWidgets(context: Context) {
        val mgr = AppWidgetManager.getInstance(context)
        val dailyIds = mgr.getAppWidgetIds(ComponentName(context, DailyBudgetWidgetProvider::class.java))
        if (dailyIds.isNotEmpty()) {
            DailyBudgetWidgetProvider.updateWidgets(context, mgr, dailyIds)
        }
        val monthlyIds = mgr.getAppWidgetIds(ComponentName(context, MonthlySummaryWidgetProvider::class.java))
        if (monthlyIds.isNotEmpty()) {
            MonthlySummaryWidgetProvider.updateWidgets(context, mgr, monthlyIds)
        }
    }
}
