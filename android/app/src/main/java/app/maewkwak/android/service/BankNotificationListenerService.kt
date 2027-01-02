package app.maewkwak.android.service

import android.app.Notification
import android.content.Intent
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import app.maewkwak.android.data.PendingTxQueue

class BankNotificationListenerService : NotificationListenerService() {

    companion object {
        const val ACTION_NEW_TX = "app.maewkwak.android.ACTION_NEW_TX"
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        sbn ?: return
        val pkg = sbn.packageName ?: return
        if (pkg !in BankNotificationParser.SUPPORTED_BANK_PACKAGES) return

        val extras = sbn.notification?.extras ?: return
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
        val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
        val text = bigText ?: extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
        if (title.isBlank() && text.isBlank()) return

        val parsed = BankNotificationParser.parse(pkg, title, text, sbn.postTime) ?: return
        val added = PendingTxQueue.enqueue(applicationContext, parsed)
        if (added) {
            sendBroadcast(Intent(ACTION_NEW_TX).setPackage(packageName))
        }
    }
}
