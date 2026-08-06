package com.yzn.quran

import android.content.Intent
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import kotlin.system.exitProcess

class RestartModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
  override fun getName() = "RestartModule"

  // Relaunches the launcher activity into a fresh task, then kills this
  // process — a plain recreate() can leave stale RTL/locale-derived layout
  // cached on some OEM skins, a fresh process can't.
  @ReactMethod
  fun restart() {
    val context = reactApplicationContext.applicationContext
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName)
    intent?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
    context.startActivity(intent)
    exitProcess(0)
  }
}
