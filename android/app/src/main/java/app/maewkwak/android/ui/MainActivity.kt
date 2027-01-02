package app.maewkwak.android.ui

import android.annotation.SuppressLint
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.documentfile.provider.DocumentFile
import androidx.webkit.WebViewAssetLoader
import app.maewkwak.android.data.PendingTxQueue
import app.maewkwak.android.service.BankNotificationListenerService
import app.maewkwak.android.update.AppUpdater
import app.maewkwak.android.widget.WidgetStore
import app.maewkwak.android.worker.SlipFolderScanWorker
import org.json.JSONObject
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var webReady = false
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private val pendingShareUris = mutableListOf<Uri>()

    private val fileChooserLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val uris = WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
            filePathCallback?.onReceiveValue(uris)
            filePathCallback = null
        }

    private val folderPickerLauncher =
        registerForActivityResult(ActivityResultContracts.OpenDocumentTree()) { treeUri ->
            if (treeUri != null) {
                val flags = Intent.FLAG_GRANT_READ_URI_PERMISSION
                try {
                    contentResolver.takePersistableUriPermission(treeUri, flags)
                } catch (_: Exception) {
                }
                val name = DocumentFile.fromTreeUri(this, treeUri)?.name ?: "Slips"
                SlipFolderScanWorker.saveWatchedFolder(applicationContext, treeUri, name)
                webView.post { webView.reload() }
            }
        }

    private val liveEventReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            pushPendingToWebView()
            pushQueuedSlipsToWebView()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.databaseEnabled = true

            addJavascriptInterface(NativeBridge(), "MaewKwakNative")

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                    return assetLoader.shouldInterceptRequest(request.url)
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    webReady = true
                    pushPendingToWebView()
                    pushQueuedSlipsToWebView()
                    flushPendingShares()
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    webView: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: FileChooserParams?
                ): Boolean {
                    this@MainActivity.filePathCallback?.onReceiveValue(null)
                    this@MainActivity.filePathCallback = filePathCallback
                    val intent = fileChooserParams?.createIntent() ?: return false
                    fileChooserLauncher.launch(intent)
                    return true
                }
            }
        }

        setContentView(webView)
        collectSharedUris(intent)
        webView.loadUrl("https://appassets.androidplatform.net/index.html")
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        collectSharedUris(intent)
        if (webReady) flushPendingShares()
    }

    override fun onResume() {
        super.onResume()
        val filter = IntentFilter().apply {
            addAction(BankNotificationListenerService.ACTION_NEW_TX)
            addAction(SlipFolderScanWorker.ACTION_NEW_SLIPS)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(liveEventReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("DEPRECATION")
            registerReceiver(liveEventReceiver, filter)
        }
        if (webReady) {
            pushPendingToWebView()
            pushQueuedSlipsToWebView()
            flushPendingShares()
        }
    }

    override fun onPause() {
        super.onPause()
        try {
            unregisterReceiver(liveEventReceiver)
        } catch (_: Exception) {
        }
    }

    @Suppress("DEPRECATION")
    private fun collectSharedUris(intent: Intent?) {
        if (intent == null) return
        when (intent.action) {
            Intent.ACTION_SEND -> {
                val uri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    intent.getParcelableExtra(Intent.EXTRA_STREAM)
                }
                if (uri != null) pendingShareUris.add(uri)
            }
            Intent.ACTION_SEND_MULTIPLE -> {
                val uris = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM, Uri::class.java)
                } else {
                    intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM)
                }
                if (uris != null) pendingShareUris.addAll(uris)
            }
        }
    }

    private fun flushPendingShares() {
        if (pendingShareUris.isEmpty()) return
        val batch = pendingShareUris.toList()
        pendingShareUris.clear()
        sendImageUrisToWeb(batch)
    }

    private fun pushQueuedSlipsToWebView() {
        val uris = SlipFolderScanWorker.drainPendingSlipUris(applicationContext)
        if (uris.isNotEmpty()) sendImageUrisToWeb(uris)
    }

    private fun sendImageUrisToWeb(uris: List<Uri>) {
        thread(name = "maewkwak-share-io") {
            for (uri in uris) {
                try {
                    val mime = contentResolver.getType(uri) ?: "image/jpeg"
                    val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: continue
                    val b64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
                    val dataUrl = "data:$mime;base64,$b64"
                    val name = DocumentFile.fromSingleUri(applicationContext, uri)?.name ?: "shared_slip.jpg"
                    val jsData = JSONObject.quote(dataUrl)
                    val jsName = JSONObject.quote(name)
                    webView.post {
                        webView.evaluateJavascript(
                            "window.__maewkwakReceiveSharedImage && window.__maewkwakReceiveSharedImage($jsData, $jsName);",
                            null
                        )
                    }
                } catch (_: Exception) {
                }
            }
        }
    }

    private fun pushPendingToWebView() {
        val pendingJson = PendingTxQueue.drainAllAsJson(applicationContext)
        if (pendingJson == "[]") return
        val escaped = JSONObject.quote(pendingJson)
        webView.post {
            webView.evaluateJavascript(
                "window.__maewkwakIngest && window.__maewkwakIngest(JSON.parse($escaped));",
                null
            )
        }
    }

    inner class NativeBridge {
        @JavascriptInterface
        fun isNotificationPermissionGranted(): Boolean {
            val enabled = Settings.Secure.getString(contentResolver, "enabled_notification_listeners") ?: return false
            val cn = ComponentName(applicationContext, BankNotificationListenerService::class.java)
            return enabled.contains(cn.flattenToString()) || enabled.contains(packageName)
        }

        @JavascriptInterface
        fun openNotificationSettings() {
            runOnUiThread {
                startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
            }
        }

        @JavascriptInterface
        fun flushPendingTransactions(): String {
            return PendingTxQueue.drainAllAsJson(applicationContext)
        }

        @JavascriptInterface
        fun syncWidgetSummary(json: String) {
            WidgetStore.saveAndRefresh(applicationContext, json)
        }

        @JavascriptInterface
        fun pickSlipFolder() {
            runOnUiThread {
                folderPickerLauncher.launch(null)
            }
        }

        @JavascriptInterface
        fun getSlipFolderName(): String {
            return SlipFolderScanWorker.getWatchedFolderName(applicationContext)
        }

        @JavascriptInterface
        fun scanSlipFolderNow() {
            SlipFolderScanWorker.triggerNow(applicationContext)
        }

        @JavascriptInterface
        fun checkForAppUpdate() {
            val versionCode = try {
                val pi = packageManager.getPackageInfo(packageName, 0)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) pi.longVersionCode.toInt() else @Suppress("DEPRECATION") pi.versionCode
            } catch (_: Exception) {
                1
            }
            AppUpdater.checkAndUpdate(this@MainActivity, versionCode)
        }

        @JavascriptInterface
        fun getAppVersion(): String {
            return try {
                packageManager.getPackageInfo(packageName, 0).versionName ?: "1.0.0"
            } catch (_: Exception) {
                "1.0.0"
            }
        }
    }
}
