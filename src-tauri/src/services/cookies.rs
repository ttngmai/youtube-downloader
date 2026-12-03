use tokio::process::Command;

use crate::error::AppError;
use crate::models::CookieSource;

const SUPPORTED_BROWSERS: &[&str] = &[
    "chrome", "chromium", "safari", "firefox", "edge", "brave", "whale",
];

pub fn append_cookie_args(
    command: &mut Command,
    source: Option<&CookieSource>,
) -> Result<(), AppError> {
    if let Some(value) = cookies_from_browser_arg(source)? {
        command.arg("--cookies-from-browser");
        command.arg(value);
    }
    Ok(())
}

pub fn cookies_from_browser_arg(source: Option<&CookieSource>) -> Result<Option<String>, AppError> {
    let Some(source) = source else {
        return Ok(None);
    };

    let browser = source.browser.trim().to_ascii_lowercase();
    if browser.is_empty() || browser == "none" {
        return Ok(None);
    }

    if !SUPPORTED_BROWSERS.contains(&browser.as_str()) {
        return Err(AppError::new(
            "invalid_options",
            "지원하지 않는 브라우저입니다.",
        ));
    }

    let profile = source
        .profile
        .as_deref()
        .map(str::trim)
        .filter(|profile| !profile.is_empty());

    let Some(profile) = profile else {
        return Ok(Some(browser));
    };

    if !is_safe_profile(profile) {
        return Err(AppError::new(
            "invalid_options",
            "브라우저 프로필 이름이 올바르지 않습니다. 콜론은 사용할 수 없습니다.",
        ));
    }

    Ok(Some(format!("{browser}:{profile}")))
}

fn is_safe_profile(profile: &str) -> bool {
    let count = profile.chars().count();
    (1..=80).contains(&count) && profile.chars().all(|ch| !ch.is_control() && ch != ':')
}

#[cfg(test)]
mod tests {
    use super::cookies_from_browser_arg;
    use crate::models::CookieSource;

    #[test]
    fn skips_missing_or_disabled_browser() {
        assert_eq!(cookies_from_browser_arg(None).unwrap(), None);
        assert_eq!(
            cookies_from_browser_arg(Some(&CookieSource {
                browser: "none".to_string(),
                profile: Some("Default".to_string()),
            }))
            .unwrap(),
            None
        );
    }

    #[test]
    fn formats_browser_and_profile() {
        assert_eq!(
            cookies_from_browser_arg(Some(&CookieSource {
                browser: "Chrome".to_string(),
                profile: None,
            }))
            .unwrap()
            .as_deref(),
            Some("chrome")
        );
        assert_eq!(
            cookies_from_browser_arg(Some(&CookieSource {
                browser: "chrome".to_string(),
                profile: Some(" Profile 1 ".to_string()),
            }))
            .unwrap()
            .as_deref(),
            Some("chrome:Profile 1")
        );
    }

    #[test]
    fn rejects_unknown_browser_and_unsafe_profile() {
        assert!(cookies_from_browser_arg(Some(&CookieSource {
            browser: "arc".to_string(),
            profile: None,
        }))
        .is_err());
        assert!(cookies_from_browser_arg(Some(&CookieSource {
            browser: "chrome".to_string(),
            profile: Some("Work:Personal".to_string()),
        }))
        .is_err());
    }
}
