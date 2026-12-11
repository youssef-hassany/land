/** Public base URL of this Land instance, e.g. https://land.dev */
export const APP_URL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "")

/** "https://land.dev" -> "land.dev" */
export const APP_HOST = APP_URL.replace(/^https?:\/\//, "")
