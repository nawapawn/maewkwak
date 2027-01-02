package app.maewkwak.android.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

object PendingTxQueue {
    private const val PREFS_NAME = "maewkwak_pending_queue"
    private const val KEY_QUEUE = "pending_txs"
    private const val KEY_RECENT_HASHES = "recent_hashes"
    private const val MAX_QUEUE = 200
    private const val MAX_RECENT = 120

    @Synchronized
    fun enqueue(context: Context, txJson: JSONObject): Boolean {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val hash = txJson.optString("slipHash", "")
        val recentArr = JSONArray(prefs.getString(KEY_RECENT_HASHES, "[]") ?: "[]")

        // Local dedup check against recent 120 items
        if (hash.isNotEmpty()) {
            for (i in 0 until recentArr.length()) {
                if (recentArr.optString(i) == hash) return false
            }
        }

        val queueArr = JSONArray(prefs.getString(KEY_QUEUE, "[]") ?: "[]")
        queueArr.put(txJson)

        // Trim oldest if exceeding cap
        val trimmedQueue = JSONArray()
        val startIdx = (queueArr.length() - MAX_QUEUE).coerceAtLeast(0)
        for (i in startIdx until queueArr.length()) {
            trimmedQueue.put(queueArr.get(i))
        }

        if (hash.isNotEmpty()) {
            recentArr.put(hash)
        }
        val trimmedRecent = JSONArray()
        val recentStart = (recentArr.length() - MAX_RECENT).coerceAtLeast(0)
        for (i in recentStart until recentArr.length()) {
            trimmedRecent.put(recentArr.get(i))
        }

        prefs.edit()
            .putString(KEY_QUEUE, trimmedQueue.toString())
            .putString(KEY_RECENT_HASHES, trimmedRecent.toString())
            .apply()
        return true
    }

    @Synchronized
    fun drainAllAsJson(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_QUEUE, "[]") ?: "[]"
        if (raw == "[]") return "[]"
        prefs.edit().putString(KEY_QUEUE, "[]").apply()
        return raw
    }
}
