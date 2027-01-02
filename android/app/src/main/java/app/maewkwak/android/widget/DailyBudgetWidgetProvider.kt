package app.maewkwak.android.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import app.maewkwak.android.R
import app.maewkwak.android.ui.MainActivity

class DailyBudgetWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        updateWidgets(context, appWidgetManager, appWidgetIds)
    }

    companion object {
        fun updateWidgets(context: Context, mgr: AppWidgetManager, ids: IntArray) {
            val summary = WidgetStore.load(context)
            val launchIntent = Intent(context, MainActivity::class.java)
            val pi = PendingIntent.getActivity(
                context,
                101,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            for (id in ids) {
                val views = RemoteViews(context.packageName, R.layout.widget_daily)
                views.setTextViewText(R.id.widget_daily_label, "แมวกวัก · เหลือวันนี้")
                views.setTextViewText(
                    R.id.widget_daily_value,
                    if (summary.dailyBudget > 0) WidgetStore.formatBaht(summary.dailyRemaining) else WidgetStore.formatBaht(summary.balance)
                )
                views.setTextViewText(
                    R.id.widget_daily_sub,
                    if (summary.dailyBudget > 0) {
                        "งบ ${WidgetStore.formatBaht(summary.dailyBudget)}/วัน · ใช้ไป ${WidgetStore.formatBaht(summary.todaySpent)}"
                    } else {
                        "แตะเพื่อตั้งงบต่อวัน"
                    }
                )
                views.setOnClickPendingIntent(R.id.widget_daily_root, pi)
                mgr.updateAppWidget(id, views)
            }
        }
    }
}
