package app.maewkwak.android.worker

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        if (context == null) return
        if (intent?.action == Intent.ACTION_BOOT_COMPLETED) {
            if (SlipFolderScanWorker.getWatchedFolderName(context).isNotBlank()) {
                SlipFolderScanWorker.schedulePeriodic(context)
            }
        }
    }
}
