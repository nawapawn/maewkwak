package app.maewkwak.android.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import app.maewkwak.android.R
import app.maewkwak.android.ui.MainActivity

class MonthlySummaryWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        updateWidgets(context, appWidgetManager, appWidgetIds)
    }

    companion object {
        fun updateWidgets(context: Context, mgr: AppWidgetManager, ids: IntArray) {
            val summary = WidgetStore.load(context)
            val launchIntent = Intent(context, MainActivity::class.java)
            val pi = PendingIntent.getActivity(
                context,
                102,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            for (id in ids) {
                val views = RemoteViews(context.packageName, R.layout.widget_monthly)
                views.setTextViewText(R.id.widget_monthly_title, "แมวกวัก · ${summary.monthLabel}")
                views.setTextViewText(R.id.widget_monthly_balance, WidgetStore.formatBaht(summary.balance))
                views.setTextViewText(
                    R.id.widget_monthly_sub,
                    "รับ ${WidgetStore.formatBaht(summary.totalIncome)} · จ่าย ${WidgetStore.formatBaht(summary.totalExpense)}"
                )
                views.setOnClickPendingIntent(R.id.widget_monthly_root, pi)
                mgr.updateAppWidget(id, views)
            }
        }
    }
}
