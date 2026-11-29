// On desktop web the app renders as an iPhone 17 screen (402 × 874 points)
// instead of stretching across the browser.
export const MAX_APP_WIDTH = 402;
export const MAX_APP_HEIGHT = 874;

// iPhone 17 safe-area insets: Dynamic Island / status bar on top, home
// indicator on the bottom. Browsers report 0, so we simulate them on web.
export const WEB_FRAME_INSETS = { top: 62, bottom: 34, left: 0, right: 0 };

// Space kept between the phone frame and the browser window edges.
export const WEB_FRAME_MARGIN = 24;

// Narrower browser windows (e.g. opening the web app on a phone) render
// full screen with the device's real insets instead of a frame.
export const WEB_FRAME_MIN_WINDOW_WIDTH = 500;
