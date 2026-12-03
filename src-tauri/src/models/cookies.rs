use serde::Deserialize;

/// Browser session to pass to yt-dlp. Cookie values are never stored.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CookieSource {
    #[serde(default)]
    pub browser: String,
    #[serde(default)]
    pub profile: Option<String>,
}
