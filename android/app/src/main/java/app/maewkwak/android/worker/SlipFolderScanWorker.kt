package app.maewkwak.android.worker

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.documentfile.provider.DocumentFile
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONArray
import java.util.concurrent.TimeUnit

class SlipFolderScanWorker(
    appContext: Context,
    params: WorkerParameters
) : Worker(appContext, params) {

    override fun doWork(): Result {
        val prefs = applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val uriStr = prefs.getString(KEY_FOLDER_URI, null) ?: return Result.success()
        val folder = DocumentFile.fromTreeUri(applicationContext, Uri.parse(uriStr)) ?: return Result.success()
        if (!folder.exists() || !folder.isDirectory) return Result.success()

        val seenSet = prefs.getStringSet(KEY_SEEN_URIS, emptySet())?.toMutableSet() ?: mutableSetOf()
        val pendingArr = JSONArray(prefs.getString(KEY_PENDING_SLIPS, "[]") ?: "[]")
        val imageRegex = Regex("\\.(jpe?g|png|webp)$", RegexOption.IGNORE_CASE)

        var added = 0
        val children = folder.listFiles()
        for (doc in children) {
            if (!doc.isFile) continue
            val name = doc.name ?: continue
            if (!imageRegex.containsMatchIn(name)) continue
            val docUri = doc.uri.toString()
            if (docUri in seenSet) continue
            seenSet.add(docUri)
            pendingArr.put(docUri)
            added++
            if (added >= 12) break
        }

        if (added > 0) {
            prefs.edit()
                .putStringSet(KEY_SEEN_URIS, seenSet)
                .putString(KEY_PENDING_SLIPS, pendingArr.toString())
                .apply()
            applicationContext.sendBroadcast(Intent(ACTION_NEW_SLIPS).setPackage(applicationContext.packageName))
        }
        return Result.success()
    }

    companion object {
        const val ACTION_NEW_SLIPS = "app.maewkwak.android.ACTION_NEW_SLIPS"
        private const val PREFS_NAME = "maewkwak_slip_folder"
        private const val KEY_FOLDER_URI = "folder_uri"
        private const val KEY_FOLDER_NAME = "folder_name"
        private const val KEY_SEEN_URIS = "seen_uris"
        private const val KEY_PENDING_SLIPS = "pending_slips"
        private const val WORK_NAME = "maewkwak_periodic_slip_scan"

        fun saveWatchedFolder(context: Context, treeUri: Uri, displayName: String) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val seen = mutableSetOf<String>()
            val folder = DocumentFile.fromTreeUri(context, treeUri)
            folder?.listFiles()?.forEach { doc ->
                if (doc.isFile) seen.add(doc.uri.toString())
            }
            prefs.edit()
                .putString(KEY_FOLDER_URI, treeUri.toString())
                .putString(KEY_FOLDER_NAME, displayName)
                .putStringSet(KEY_SEEN_URIS, seen)
                .apply()
            schedulePeriodic(context)
        }

        fun getWatchedFolderName(context: Context): String {
            return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .getString(KEY_FOLDER_NAME, "") ?: ""
        }

        fun drainPendingSlipUris(context: Context): List<Uri> {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val raw = prefs.getString(KEY_PENDING_SLIPS, "[]") ?: "[]"
            if (raw == "[]") return emptyList()
            prefs.edit().putString(KEY_PENDING_SLIPS, "[]").apply()
            val arr = JSONArray(raw)
            val out = mutableListOf<Uri>()
            for (i in 0 until arr.length()) {
                val u = arr.optString(i)
                if (u.isNotBlank()) out.add(Uri.parse(u))
            }
            return out
        }

        fun schedulePeriodic(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiresBatteryNotLow(true)
                .build()
            val req = PeriodicWorkRequestBuilder<SlipFolderScanWorker>(60, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build()
            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                req
            )
        }

        fun triggerNow(context: Context) {
            WorkManager.getInstance(context).enqueue(OneTimeWorkRequestBuilder<SlipFolderScanWorker>().build())
        }
    }
}
