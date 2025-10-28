/**
 * Relayer SDK 动态加载器
 * 参考 frontend/fhevm/internal/RelayerSDKLoader.ts
 */

import { SDK_CDN_URL } from "./constants";
import type { FhevmWindowType, RelayerSDKType } from "./fhevm";

export class RelayerSDKLoader {
  private _trace?: (...args: any[]) => void;

  constructor(options: { trace?: (...args: any[]) => void } = {}) {
    this._trace = options.trace;
  }

  public isLoaded(): boolean {
    if (typeof window === "undefined") {
      throw new Error("RelayerSDKLoader: can only be used in the browser.");
    }
    return isFhevmWindowType(window, this._trace);
  }

  public load(): Promise<void> {
    this._trace?.("[RelayerSDKLoader] load...");

    if (typeof window === "undefined") {
      this._trace?.("[RelayerSDKLoader] window === undefined");
      return Promise.reject(
        new Error("RelayerSDKLoader: can only be used in the browser.")
      );
    }

    if ("relayerSDK" in window) {
      if (!isFhevmRelayerSDKType((window as any).relayerSDK, this._trace)) {
        this._trace?.("[RelayerSDKLoader] window.relayerSDK is invalid");
        throw new Error("RelayerSDKLoader: Unable to load FHEVM Relayer SDK");
      }
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const existingScript = document.querySelector(
        `script[src="${SDK_CDN_URL}"]`
      );

      if (existingScript) {
        if (!isFhevmWindowType(window, this._trace)) {
          reject(
            new Error(
              "RelayerSDKLoader: window.relayerSDK object is invalid."
            )
          );
        }
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = SDK_CDN_URL;
      script.type = "text/javascript";
      script.async = true;

      script.onload = () => {
        if (!isFhevmWindowType(window, this._trace)) {
          this._trace?.("[RelayerSDKLoader] script onload FAILED...");
          reject(
            new Error(
              `RelayerSDKLoader: window.relayerSDK object is invalid after loading from ${SDK_CDN_URL}`
            )
          );
        }
        resolve();
      };

      script.onerror = () => {
        this._trace?.("[RelayerSDKLoader] script onerror...");
        reject(
          new Error(
            `RelayerSDKLoader: Failed to load Relayer SDK from ${SDK_CDN_URL}`
          )
        );
      };

      this._trace?.("[RelayerSDKLoader] adding script to DOM...");
      document.head.appendChild(script);
      this._trace?.("[RelayerSDKLoader] script added!");
    });
  }
}

function isFhevmRelayerSDKType(
  o: unknown,
  trace?: (...args: any[]) => void
): o is RelayerSDKType {
  if (typeof o === "undefined" || o === null || typeof o !== "object") {
    trace?.("RelayerSDKLoader: relayerSDK is not a valid object");
    return false;
  }

  if (!objHasProperty(o, "initSDK", "function", trace)) {
    trace?.("RelayerSDKLoader: relayerSDK.initSDK is invalid");
    return false;
  }

  if (!objHasProperty(o, "createInstance", "function", trace)) {
    trace?.("RelayerSDKLoader: relayerSDK.createInstance is invalid");
    return false;
  }

  if (!objHasProperty(o, "SepoliaConfig", "object", trace)) {
    trace?.("RelayerSDKLoader: relayerSDK.SepoliaConfig is invalid");
    return false;
  }

  if ("__initialized__" in o) {
    if (o.__initialized__ !== true && o.__initialized__ !== false) {
      trace?.("RelayerSDKLoader: relayerSDK.__initialized__ is invalid");
      return false;
    }
  }

  return true;
}

export function isFhevmWindowType(
  win: unknown,
  trace?: (...args: any[]) => void
): win is FhevmWindowType {
  if (typeof win === "undefined" || win === null || typeof win !== "object") {
    trace?.("RelayerSDKLoader: window is not a valid object");
    return false;
  }

  if (!("relayerSDK" in win)) {
    trace?.("RelayerSDKLoader: window does not contain 'relayerSDK' property");
    return false;
  }

  return isFhevmRelayerSDKType((win as any).relayerSDK, trace);
}

function objHasProperty<T extends object, K extends PropertyKey, V extends string>(
  obj: T,
  propertyName: K,
  propertyType: V,
  trace?: (...args: any[]) => void
): boolean {
  if (!obj || typeof obj !== "object") {
    return false;
  }

  if (!(propertyName in obj)) {
    trace?.(`RelayerSDKLoader: missing ${String(propertyName)}.`);
    return false;
  }

  const value = (obj as Record<K, unknown>)[propertyName];

  if (value === null || value === undefined) {
    trace?.(`RelayerSDKLoader: ${String(propertyName)} is null or undefined.`);
    return false;
  }

  if (typeof value !== propertyType) {
    trace?.(
      `RelayerSDKLoader: ${String(propertyName)} is not a ${propertyType}.`
    );
    return false;
  }

  return true;
}

