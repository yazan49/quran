import Foundation
import React

@objc(RestartModule)
class RestartModule: NSObject {
  @objc
  static func requiresMainQueueSetup() -> Bool {
    false
  }

  @objc
  func restart() {
    DispatchQueue.main.async {
      RCTTriggerReloadCommandListeners("Language changed")
    }
  }
}
