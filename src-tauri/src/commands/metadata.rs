use tauri::AppHandle;

use crate::error::AppError;
use crate::models::{CookieSource, VideoInfo};
use crate::services::{bins, ytdlp};

#[tauri::command]
pub async fn fetch_video_info(
    app: AppHandle,
    url: String,
    cookies: Option<CookieSource>,
) -> Result<VideoInfo, AppError> {
    let binary = ytdlp::resolve_binary(&app)?;
    let js_runtime = bins::resolve_js_runtime(&app);
    ytdlp::fetch_metadata(&binary, &url, cookies.as_ref(), js_runtime.as_ref()).await
}
