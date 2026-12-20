/**
 * Rules version. Bump whenever scoring values or deck composition change:
 * challenge links and saved results carry it so a link made under different
 * rules is refused instead of silently producing a different game.
 */
export const GAME_VERSION = 1;
export const SUPPORTED_VERSIONS: readonly number[] = [GAME_VERSION];
export const APP_VERSION = '1.0.0';
