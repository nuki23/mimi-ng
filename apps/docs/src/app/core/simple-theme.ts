import { mimiThemeToCss } from '@/components/ui/theme/provider';
import { MIMI_THEME_SIMPLE } from '@/components/ui/theme/simple';

/** El CSS del tema «Simple». En su propio archivo: solo lo descarga quien lo elige. */
export const SIMPLE_THEME_CSS = mimiThemeToCss(MIMI_THEME_SIMPLE);
