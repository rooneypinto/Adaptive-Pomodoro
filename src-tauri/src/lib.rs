use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{LogicalSize, Manager};

const MAIN_TRAY_ID: &str = "main-tray";

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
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
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            update_tray_status,
            set_always_on_top,
            set_compact_window,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Adaptive Pomodoro");
}
