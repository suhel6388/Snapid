use serde::Serialize;
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem, Submenu},
    Emitter, Manager,
};

#[derive(Serialize)]
struct AppInfo {
    app_name: String,
    version: String,
    os: String,
    arch: String,
}

#[tauri::command]
fn get_app_info(app: tauri::AppHandle) -> AppInfo {
    let pkg = app.package_info();
    AppInfo {
        app_name: pkg.name.clone(),
        version: pkg.version.to_string(),
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}

fn build_app_menu(app: &tauri::AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let open_item = MenuItem::with_id(app, "open", "Open Photograph...", true, Some("CmdOrCtrl+O"))?;
    let export_single_item = MenuItem::with_id(
        app,
        "export-single",
        "Export Single Photo...",
        true,
        Some("CmdOrCtrl+E"),
    )?;
    let export_sheet_item = MenuItem::with_id(
        app,
        "export-sheet",
        "Export Print Sheet...",
        true,
        Some("CmdOrCtrl+Shift+E"),
    )?;
    let reveal_last_item = MenuItem::with_id(
        app,
        "reveal-last",
        "Reveal Last Export in Folder",
        true,
        None::<&str>,
    )?;

    let file_menu = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &open_item,
            &PredefinedMenuItem::separator(app)?,
            &export_single_item,
            &export_sheet_item,
            &reveal_last_item,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, Some("Quit"))?,
        ],
    )?;

    let undo_item = MenuItem::with_id(app, "undo", "Undo Mask Stroke", true, Some("CmdOrCtrl+Z"))?;
    let redo_item = MenuItem::with_id(
        app,
        "redo",
        "Redo Mask Stroke",
        true,
        Some("CmdOrCtrl+Shift+Z"),
    )?;
    let reset_item = MenuItem::with_id(app, "reset", "Reset Crop & Adjustments", true, None::<&str>)?;

    let edit_menu = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &undo_item,
            &redo_item,
            &PredefinedMenuItem::separator(app)?,
            &reset_item,
        ],
    )?;

    let remove_bg_item = MenuItem::with_id(
        app,
        "remove-bg",
        "Remove Background Locally",
        true,
        Some("CmdOrCtrl+B"),
    )?;
    let ai_menu = Submenu::with_items(app, "AI Studio", true, &[&remove_bg_item])?;

    let guides_item = MenuItem::with_id(app, "toggle-guides", "Toggle Passport Guides", true, Some("G"))?;
    let zoom_in_item = MenuItem::with_id(app, "zoom-in", "Zoom In", true, Some("CmdOrCtrl+="))?;
    let zoom_out_item = MenuItem::with_id(app, "zoom-out", "Zoom Out", true, Some("CmdOrCtrl+-"))?;
    let zoom_fit_item = MenuItem::with_id(app, "zoom-fit", "Fit Canvas", true, Some("CmdOrCtrl+0"))?;

    let view_menu = Submenu::with_items(
        app,
        "View",
        true,
        &[
            &guides_item,
            &PredefinedMenuItem::separator(app)?,
            &zoom_in_item,
            &zoom_out_item,
            &zoom_fit_item,
        ],
    )?;

    let shortcuts_item = MenuItem::with_id(app, "shortcuts", "Keyboard Shortcuts", true, None::<&str>)?;
    let help_menu = Submenu::with_items(app, "Help", true, &[&shortcuts_item])?;

    Menu::with_items(
        app,
        &[&file_menu, &edit_menu, &ai_menu, &view_menu, &help_menu],
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let menu = build_app_menu(app.handle())?;
            app.set_menu(menu)?;

            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_title("Passport Photo Studio");
            }
            Ok(())
        })
        .on_menu_event(|app, event| {
            let id = event.id().as_ref().to_string();
            let _ = app.emit("studio-menu", id);
        })
        .invoke_handler(tauri::generate_handler![get_app_info])
        .run(tauri::generate_context!())
        .expect("error while running Passport Photo Studio");
}
