package com.nocturnall.nanayam

import android.os.Bundle
import android.widget.FrameLayout
import android.widget.TextView
import android.view.Gravity
import android.util.TypedValue
import android.graphics.Typeface
import androidx.core.content.ContextCompat
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import org.devio.rn.splashscreen.SplashScreen

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "Nanayam"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    try {
      SplashScreen.show(this)
      
      // Add "Nanayam" text at the bottom of the splash screen
      // Use post to ensure the view hierarchy is ready
      window.decorView.post {
        val rootView = window.decorView.rootView as? FrameLayout
        rootView?.let {
          val textView = TextView(this).apply {
            text = "Nanayam"
            textSize = 24f
            setTypeface(null, Typeface.BOLD)
            setTextColor(ContextCompat.getColor(this@MainActivity, R.color.primary))
            gravity = Gravity.CENTER_HORIZONTAL
          }
          
          val layoutParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT
          ).apply {
            gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            bottomMargin = TypedValue.applyDimension(
              TypedValue.COMPLEX_UNIT_DIP,
              48f,
              resources.displayMetrics
            ).toInt()
          }
          
          it.addView(textView, layoutParams)
        }
      }
    } catch (e: Exception) {
      // If splash screen fails, continue anyway
      e.printStackTrace()
    }
  }
}
