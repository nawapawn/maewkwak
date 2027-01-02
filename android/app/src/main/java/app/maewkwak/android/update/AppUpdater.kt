package app.maewkwak.android.update

import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.concurrent.thread

/**
 * In-App APK Auto-Updater:
 * 1. Fetches latest.json from GitHub Releases
 * 2. Compares versionCode against installed app
 * 3. Downloads APK to cache/updates/ and verifies SHA-256
 * 4. Launches system PackageInstaller via FileProvider
 */
object AppUpdater {
    private const val LATEST_JSON_URL =
        "https://github.com/nawapawn/maewkwak/releases/latest/download/latest.json"

    fun checkAndUpdate(context: Context, currentVersionCode: Int) {
        val mainHandler = Handler(Looper.getMainLooper())
        fun toast(msg: String) = mainHandler.post {
            Toast.makeText(context, msg, Toast.LENGTH_LONG).show()
        }

        toast("กำลังเช็กอัปเดตแมวกวัก...")
        thread(name = "maewkwak-updater") {
            try {
                val conn = (URL(LATEST_JSON_URL).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 10_000
                    readTimeout = 10_000
                    instanceFollowRedirects = true
                }
                if (conn.responseCode != 200) {
                    toast("ยังไม่พบไฟล์อัปเดตบน GitHub Releases")
                    return@thread
                }
                val body = conn.inputStream.bufferedReader().use { it.readText() }
                val json = JSONObject(body)
                val remoteCode = json.optInt("versionCode", 0)
                val remoteName = json.optString("versionName", "")
                val apkUrl = json.optString("apkUrl", "")
                val expectedSha = json.optString("sha256", "").lowercase()

                if (remoteCode <= currentVersionCode || apkUrl.isBlank()) {
                    toast("ใช้เวอร์ชันล่าสุดอยู่แล้ว!")
                    return@thread
                }

                // Only allow downloading from github.com / objects.githubusercontent.com
                val host = URL(apkUrl).host.lowercase()
                if (!host.endsWith("github.com") && !host.endsWith("githubusercontent.com")) {
                    toast("ลิงก์อัปเดตไม่ปลอดภัย")
                    return@thread
                }

                toast("พบเวอร์ชันใหม่ v$remoteName กำลังดาวน์โหลด...")
                val outDir = File(context.cacheDir, "updates").apply { mkdirs() }
                val apkFile = File(outDir, "maewkwak-update.apk")

                val dlConn = (URL(apkUrl).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 15_000
                    readTimeout = 30_000
                    instanceFollowRedirects = true
                }
                val md = MessageDigest.getInstance("SHA-256")
                dlConn.inputStream.use { input ->
                    apkFile.outputStream().use { output ->
                        val buf = ByteArray(8192)
                        while (true) {
                            val n = input.read(buf)
                            if (n <= 0) break
                            md.update(buf, 0, n)
                            output.write(buf, 0, n)
                        }
                    }
                }

                if (expectedSha.isNotBlank()) {
                    val actualSha = md.digest().joinToString("") { "%02x".format(it) }
                    if (actualSha != expectedSha) {
                        apkFile.delete()
                        toast("ไฟล์อัปเดตไม่ผ่านการตรวจ SHA-256")
                        return@thread
                    }
                }

                val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", apkFile)
                val installIntent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(uri, "application/vnd.android.package-archive")
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                mainHandler.post { context.startActivity(installIntent) }
            } catch (_: Exception) {
                toast("เช็กอัปเดตไม่สำเร็จ กรุณาลองใหม่")
            }
        }
    }
}
