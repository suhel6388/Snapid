use std::fs;
use std::io::Write;
use std::path::PathBuf;
use serde::{Deserialize, Serialize};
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

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct LocalModelFile {
    file_name: String,
    size_bytes: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ModelDownloadProgress {
    model_id: String,
    downloaded_bytes: u64,
    total_bytes: Option<u64>,
    percent: u8,
}

#[derive(Deserialize)]
struct GitHubAsset {
    name: String,
    browser_download_url: String,
    size: u64,
}

#[derive(Deserialize)]
struct GitHubRelease {
    tag_name: String,
    name: Option<String>,
    html_url: String,
    body: Option<String>,
    published_at: Option<String>,
    assets: Option<Vec<GitHubAsset>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateAssetPayload {
    name: String,
    download_url: String,
    size_bytes: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateCheckPayload {
    tag_name: String,
    release_name: Option<String>,
    release_url: String,
    release_notes: Option<String>,
    published_at: Option<String>,
    assets: Vec<UpdateAssetPayload>,
}

fn sanitize_model_filename(file_name: &str) -> Result<String, String> {
    if file_name.is_empty()
        || file_name.contains('/')
        || file_name.contains('\\')
        || file_name.contains("..")
        || !file_name.ends_with(".onnx")
    {
        return Err("Invalid model file name.".to_string());
    }
    Ok(file_name.to_string())
}

fn models_storage_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let base = app
        .path()
        .app_local_data_dir()
        .map_err(|e| format!("Could not resolve app local data directory: {e}"))?;
    let dir = base.join("models");
    fs::create_dir_all(&dir)
        .map_err(|e| format!("Could not create local models directory: {e}"))?;
    Ok(dir)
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

#[tauri::command]
fn check_optional_models(app: tauri::AppHandle) -> Result<Vec<LocalModelFile>, String> {
    let dir = models_storage_dir(&app)?;
    let mut found = Vec::new();
    let entries = fs::read_dir(&dir)
        .map_err(|e| format!("Failed to read models directory: {e}"))?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) == Some("onnx") {
            if let (Some(name), Ok(meta)) = (
                path.file_name().and_then(|s| s.to_str()),
                entry.metadata(),
            ) {
                found.push(LocalModelFile {
                    file_name: name.to_string(),
                    size_bytes: meta.len(),
                });
            }
        }
    }
    Ok(found)
}

#[tauri::command]
async fn download_optional_model(
    app: tauri::AppHandle,
    model_id: String,
    url: String,
    file_name: String,
) -> Result<u64, String> {
    let safe_name = sanitize_model_filename(&file_name)?;
    let dir = models_storage_dir(&app)?;
    let final_path = dir.join(&safe_name);
    let part_path = dir.join(format!("{safe_name}.part"));

    let client = reqwest::Client::builder()
        .user_agent("PassportPhotoStudio/1.0")
        .build()
        .map_err(|e| format!("Failed to initialize HTTP client: {e}"))?;

    let mut response = client
        .get(&url)
        .send()
        .await
        .map_err(|e| format!("Download failed (check internet connection): {e}"))?;

    if !response.status().is_success() {
        return Err(format!("Server returned HTTP {}", response.status()));
    }

    let total_bytes = response.content_length();
    let mut file = fs::File::create(&part_path)
        .map_err(|e| format!("Failed to create local model file: {e}"))?;

    let mut downloaded_bytes: u64 = 0;
    let mut last_percent: u8 = 0;

    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|e| format!("Download interrupted: {e}"))?
    {
        file.write_all(&chunk)
            .map_err(|e| format!("Disk write error: {e}"))?;
        downloaded_bytes += chunk.len() as u64;

        let percent = match total_bytes {
            Some(total) if total > 0 => ((downloaded_bytes * 100) / total).min(100) as u8,
            _ => 0,
        };

        if percent != last_percent || total_bytes.is_none() {
            last_percent = percent;
            let _ = app.emit(
                "model-download-progress",
                ModelDownloadProgress {
                    model_id: model_id.clone(),
                    downloaded_bytes,
                    total_bytes,
                    percent,
                },
            );
        }
    }

    file.flush()
        .map_err(|e| format!("Failed to flush model file: {e}"))?;
    drop(file);

    if final_path.exists() {
        let _ = fs::remove_file(&final_path);
    }
    fs::rename(&part_path, &final_path)
        .map_err(|e| format!("Failed to finalize model file: {e}"))?;

    Ok(downloaded_bytes)
}

#[tauri::command]
fn read_optional_model(
    app: tauri::AppHandle,
    file_name: String,
) -> Result<tauri::ipc::Response, String> {
    let safe_name = sanitize_model_filename(&file_name)?;
    let path = models_storage_dir(&app)?.join(safe_name);
    let bytes = fs::read(&path)
        .map_err(|e| format!("Optional model not found locally: {e}"))?;
    Ok(tauri::ipc::Response::new(bytes))
}

#[tauri::command]
fn delete_optional_model(app: tauri::AppHandle, file_name: String) -> Result<(), String> {
    let safe_name = sanitize_model_filename(&file_name)?;
    let path = models_storage_dir(&app)?.join(safe_name);
    if path.exists() {
        fs::remove_file(&path)
            .map_err(|e| format!("Failed to delete model file: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
async fn check_for_updates(app: tauri::AppHandle) -> Result<Option<UpdateCheckPayload>, String> {
    let version = app.package_info().version.to_string();
    let client = reqwest::Client::builder()
        .user_agent(format!("PassportPhotoStudio/{version}"))
        .timeout(std::time::Duration::from_secs(6))
        .build()
        .map_err(|e| format!("Failed to initialize HTTP client: {e}"))?;

    let response = client
        .get("https://api.github.com/repos/suhel6388/Snapid/releases/latest")
        .header("Accept", "application/vnd.github+json")
        .send()
        .await
        .map_err(|e| format!("Network request failed: {e}"))?;

    if response.status() == reqwest::StatusCode::NOT_FOUND {
        return Ok(None);
    }

    if !response.status().is_success() {
        return Err(format!("GitHub API returned HTTP {}", response.status()));
    }

    let body = response
        .text()
        .await
        .map_err(|e| format!("Failed to read release response: {e}"))?;

    let release: GitHubRelease = serde_json::from_str(&body)
        .map_err(|e| format!("Failed to parse release metadata: {e}"))?;

    let assets = release
        .assets
        .unwrap_or_default()
        .into_iter()
        .map(|a| UpdateAssetPayload {
            name: a.name,
            download_url: a.browser_download_url,
            size_bytes: a.size,
        })
        .collect();

    Ok(Some(UpdateCheckPayload {
        tag_name: release.tag_name,
        release_name: release.name,
        release_url: release.html_url,
        release_notes: release.body,
        published_at: release.published_at,
        assets,
    }))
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
    let check_updates_item = MenuItem::with_id(app, "check-updates", "Check for Updates...", true, None::<&str>)?;
    let help_menu = Submenu::with_items(
        app,
        "Help",
        true,
        &[
            &shortcuts_item,
            &PredefinedMenuItem::separator(app)?,
            &check_updates_item,
        ],
    )?;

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
        .invoke_handler(tauri::generate_handler![
            get_app_info,
            check_optional_models,
            download_optional_model,
            read_optional_model,
            delete_optional_model,
            check_for_updates
        ])
        .run(tauri::generate_context!())
        .expect("error while running Passport Photo Studio");
}
