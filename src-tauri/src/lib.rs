use std::sync::Mutex;

use serde::Serialize;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{LogicalSize, Manager};

#[cfg(desktop)]
use tauri::Emitter;
#[cfg(desktop)]
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};
#[cfg(desktop)]
use tauri_plugin_updater::UpdaterExt;

const MAIN_TRAY_ID: &str = "main-tray";
const DEFAULT_PARKING_LOT_SHORTCUT: &str = "CommandOrControl+Shift+P";
#[cfg(desktop)]
const PARKING_LOT_OPEN_EVENT: &str = "parking-lot:open";
#[cfg(desktop)]
const UPDATER_PROGRESS_EVENT: &str = "updater:progress";

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopInfo {
    version: String,
    os: String,
    arch: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct GlobalShortcutStatus {
    shortcut: String,
    enabled: bool,
    registered: bool,
    error: Option<String>,
}

struct GlobalShortcutState {
    shortcut: String,
    enabled: bool,
    registered: bool,
    error: Option<String>,
}

impl GlobalShortcutState {
    fn to_status(&self) -> GlobalShortcutStatus {
        GlobalShortcutStatus {
            shortcut: self.shortcut.clone(),
            enabled: self.enabled,
            registered: self.registered,
            error: self.error.clone(),
        }
    }
}

struct UpdaterConfigState {
    configured: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct AppUpdateInfo {
    status: String,
    current_version: String,
    latest_version: Option<String>,
    notes: Option<String>,
    date: Option<String>,
    error: Option<String>,
}

#[cfg(desktop)]
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdaterProgressPayload {
    downloaded: u64,
    total: Option<u64>,
}

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn has_valid_updater_pubkey(config: &tauri::Config) -> bool {
    serde_json::to_value(&config.plugins)
        .ok()
        .and_then(|plugins| plugins.get("updater").cloned())
        .and_then(|updater| {
            updater
                .get("pubkey")
                .and_then(|v| v.as_str())
                .map(str::to_string)
        })
        .map(|pubkey| {
            let trimmed = pubkey.trim();
            !trimmed.is_empty() && !trimmed.starts_with("REPLACE_")
        })
        .unwrap_or(false)
}

#[cfg(desktop)]
fn apply_global_shortcut(
    app: &tauri::AppHandle,
    state: &Mutex<GlobalShortcutState>,
    target_shortcut: &str,
    enabled: bool,
) -> Result<GlobalShortcutStatus, String> {
    let normalized = target_shortcut.trim().to_string();
    if normalized.is_empty() {
        return Err("Global shortcut cannot be empty.".to_string());
    }

    let parsed: Shortcut = normalized
        .parse()
        .map_err(|e| format!("Invalid global shortcut '{normalized}': {e}"))?;

    let mut guard = state
        .lock()
        .map_err(|_| "Failed to lock global shortcut state.".to_string())?;

    let gs = app.global_shortcut();

    if guard.shortcut == normalized && guard.enabled == enabled {
        if !enabled && !guard.registered {
            return Ok(guard.to_status());
        }
        if enabled && guard.registered && gs.is_registered(parsed.clone()) {
            return Ok(guard.to_status());
        }
    }

    if let Ok(prev_shortcut) = guard.shortcut.parse::<Shortcut>() {
        if guard.registered || gs.is_registered(prev_shortcut.clone()) {
            let _ = gs.unregister(prev_shortcut);
        }
    }

    guard.shortcut = normalized;
    guard.enabled = enabled;

    if enabled {
        match gs.register(parsed) {
            Ok(()) => {
                guard.registered = true;
                guard.error = None;
            }
            Err(err) => {
                guard.registered = false;
                guard.error = Some(err.to_string());
            }
        }
    } else {
        guard.registered = false;
        guard.error = None;
    }

    Ok(guard.to_status())
}

#[cfg(not(desktop))]
fn apply_global_shortcut(
    _app: &tauri::AppHandle,
    _state: &Mutex<GlobalShortcutState>,
    _target_shortcut: &str,
    _enabled: bool,
) -> Result<GlobalShortcutStatus, String> {
    Err("Global shortcuts are only supported on desktop platforms.".to_string())
}

/// Updates the system tray / macOS menu bar title and tooltip with live timer status.
#[tauri::command]
fn update_tray_status(app: tauri::AppHandle, label: String, tooltip: String) {
    if let Some(tray) = app.tray_by_id(MAIN_TRAY_ID) {
        #[cfg(target_os = "macos")]
        {
            let title = if label.is_empty() {
                None
            } else {
                Some(label.as_str())
            };
            let _ = tray.set_title(title);
        }
        #[cfg(not(target_os = "macos"))]
        {
            let _ = label;
        }

        let tip = if tooltip.is_empty() {
            None
        } else {
            Some(tooltip.as_str())
        };
        let _ = tray.set_tooltip(tip);
    }
}

/// Toggles always-on-top pinning for the active desktop window.
#[tauri::command]
fn set_always_on_top(window: tauri::WebviewWindow, enabled: bool) -> Result<bool, String> {
    window
        .set_always_on_top(enabled)
        .map(|_| enabled)
        .map_err(|e| e.to_string())
}

/// Switches the window between compact mini-timer size and full workspace size.
#[tauri::command]
fn set_compact_window(window: tauri::WebviewWindow, compact: bool) -> Result<(), String> {
    let size = if compact {
        LogicalSize::new(460.0_f64, 640.0_f64)
    } else {
        LogicalSize::new(960.0_f64, 740.0_f64)
    };
    window.set_size(size).map_err(|e| e.to_string())
}

/// Returns desktop app version, operating system, and CPU architecture.
#[tauri::command]
fn get_desktop_info(app: tauri::AppHandle) -> DesktopInfo {
    DesktopInfo {
        version: app.package_info().version.to_string(),
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}

/// Returns the current global shortcut status for Thought Parking Lot.
#[tauri::command]
fn get_global_shortcut_status(
    state: tauri::State<'_, Mutex<GlobalShortcutState>>,
) -> GlobalShortcutStatus {
    state
        .lock()
        .unwrap_or_else(|poisoned| poisoned.into_inner())
        .to_status()
}

/// Enables or disables the global shortcut without losing the configured binding.
#[tauri::command]
fn set_global_shortcut_enabled(
    app: tauri::AppHandle,
    state: tauri::State<'_, Mutex<GlobalShortcutState>>,
    enabled: bool,
) -> Result<GlobalShortcutStatus, String> {
    let current_shortcut = {
        let guard = state
            .lock()
            .map_err(|_| "Failed to lock global shortcut state.".to_string())?;
        guard.shortcut.clone()
    };
    apply_global_shortcut(&app, &state, &current_shortcut, enabled)
}

/// Updates the global shortcut binding (validating syntax before replacing the active shortcut).
#[tauri::command]
fn set_global_shortcut(
    app: tauri::AppHandle,
    state: tauri::State<'_, Mutex<GlobalShortcutState>>,
    shortcut: String,
) -> Result<GlobalShortcutStatus, String> {
    let enabled = {
        let guard = state
            .lock()
            .map_err(|_| "Failed to lock global shortcut state.".to_string())?;
        guard.enabled
    };
    apply_global_shortcut(&app, &state, &shortcut, enabled)
}

/// Atomically syncs both the global shortcut binding and enabled state.
#[tauri::command]
fn sync_global_shortcut(
    app: tauri::AppHandle,
    state: tauri::State<'_, Mutex<GlobalShortcutState>>,
    shortcut: String,
    enabled: bool,
) -> Result<GlobalShortcutStatus, String> {
    apply_global_shortcut(&app, &state, &shortcut, enabled)
}

/// Checks for an available application update via tauri-plugin-updater.
#[tauri::command]
async fn check_for_app_update(
    app: tauri::AppHandle,
    updater_config: tauri::State<'_, UpdaterConfigState>,
) -> Result<AppUpdateInfo, String> {
    let current_version = app.package_info().version.to_string();
    if !updater_config.configured {
        return Ok(AppUpdateInfo {
            status: "unconfigured".to_string(),
            current_version,
            latest_version: None,
            notes: None,
            date: None,
            error: None,
        });
    }

    #[cfg(desktop)]
    {
        let updater = match app.updater() {
            Ok(u) => u,
            Err(err) => {
                return Ok(AppUpdateInfo {
                    status: "error".to_string(),
                    current_version,
                    latest_version: None,
                    notes: None,
                    date: None,
                    error: Some(err.to_string()),
                });
            }
        };

        match updater.check().await {
            Ok(Some(update)) => Ok(AppUpdateInfo {
                status: "available".to_string(),
                current_version,
                latest_version: Some(update.version),
                notes: update.body,
                date: update.date.map(|d| d.to_string()),
                error: None,
            }),
            Ok(None) => Ok(AppUpdateInfo {
                status: "up-to-date".to_string(),
                current_version,
                latest_version: None,
                notes: None,
                date: None,
                error: None,
            }),
            Err(err) => Ok(AppUpdateInfo {
                status: "error".to_string(),
                current_version,
                latest_version: None,
                notes: None,
                date: None,
                error: Some(err.to_string()),
            }),
        }
    }

    #[cfg(not(desktop))]
    {
        Ok(AppUpdateInfo {
            status: "unavailable".to_string(),
            current_version,
            latest_version: None,
            notes: None,
            date: None,
            error: None,
        })
    }
}

/// Downloads, verifies, and installs an available application update, emitting progress events.
#[tauri::command]
async fn install_app_update(
    app: tauri::AppHandle,
    updater_config: tauri::State<'_, UpdaterConfigState>,
) -> Result<(), String> {
    if !updater_config.configured {
        return Err("In-app updates are not configured for this build.".to_string());
    }

    #[cfg(desktop)]
    {
        let updater = app.updater().map_err(|e| e.to_string())?;
        let update = updater
            .check()
            .await
            .map_err(|e| e.to_string())?
            .ok_or_else(|| "No update is currently available.".to_string())?;

        let progress_app = app.clone();
        let mut downloaded_total: u64 = 0;

        update
            .download_and_install(
                move |chunk_length, content_length| {
                    downloaded_total = downloaded_total.saturating_add(chunk_length as u64);
                    let _ = progress_app.emit(
                        UPDATER_PROGRESS_EVENT,
                        UpdaterProgressPayload {
                            downloaded: downloaded_total,
                            total: content_length,
                        },
                    );
                },
                || {},
            )
            .await
            .map_err(|e| e.to_string())?;

        #[cfg(not(target_os = "windows"))]
        {
            let restart_app = app.clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_millis(200));
                restart_app.restart();
            });
        }

        Ok(())
    }

    #[cfg(not(desktop))]
    {
        let _ = app;
        Err("In-app updates are only supported on desktop platforms.".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let show_item =
                MenuItem::with_id(app, "show", "Show Adaptive Pomodoro", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::with_id(MAIN_TRAY_ID)
                .menu(&menu)
                .show_menu_on_left_click(false)
                .tooltip("Adaptive Pomodoro")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => show_main_window(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main_window(tray.app_handle());
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }

            tray_builder.build(app)?;

            let mut initial_shortcut_state = GlobalShortcutState {
                shortcut: DEFAULT_PARKING_LOT_SHORTCUT.to_string(),
                enabled: true,
                registered: false,
                error: None,
            };

            #[cfg(desktop)]
            {
                app.handle().plugin(
                    tauri_plugin_global_shortcut::Builder::new()
                        .with_handler(|app, _shortcut, event| {
                            if matches!(event.state(), ShortcutState::Pressed) {
                                show_main_window(app);
                                let _ = app.emit(PARKING_LOT_OPEN_EVENT, ());
                            }
                        })
                        .build(),
                )?;

                if let Ok(default_shortcut) = DEFAULT_PARKING_LOT_SHORTCUT.parse::<Shortcut>() {
                    match app.global_shortcut().register(default_shortcut) {
                        Ok(()) => {
                            initial_shortcut_state.registered = true;
                        }
                        Err(err) => {
                            initial_shortcut_state.registered = false;
                            initial_shortcut_state.error = Some(err.to_string());
                        }
                    }
                }
            }

            app.manage(Mutex::new(initial_shortcut_state));

            let updater_configured = has_valid_updater_pubkey(app.config());
            #[cfg(desktop)]
            if updater_configured {
                app.handle()
                    .plugin(tauri_plugin_updater::Builder::new().build())?;
            }
            app.manage(UpdaterConfigState {
                configured: updater_configured,
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            update_tray_status,
            set_always_on_top,
            set_compact_window,
            get_desktop_info,
            get_global_shortcut_status,
            set_global_shortcut_enabled,
            set_global_shortcut,
            sync_global_shortcut,
            check_for_app_update,
            install_app_update,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Adaptive Pomodoro");
}
