/** Cor de categoria e ícone de linha de cada emoji usado nos títulos e números. */
import type { Tom } from './theme';

/** Cor pastel de cada emoji: tarefas em pêssego, dinheiro em menta, estudo em lilás… */
export const TOM_DE: Record<string, Tom> = {
  '💭': 'rosa', '🌸': 'rosa', '💛': 'rosa', '🗓️': 'rosa', '🎨': 'rosa',
  '✅': 'pessego', '📝': 'pessego', '⏭️': 'pessego', '🗒️': 'pessego', '⏰': 'pessego', '🧾': 'pessego', '📦': 'pessego', '🛑': 'pessego', '🚪': 'pessego',
  '⭐': 'sol', '🎯': 'sol', '✨': 'sol', '🏆': 'sol', '🎄': 'sol', '⚡': 'sol', '💡': 'sol', '🔔': 'sol',
  '🌱': 'menta', '🧮': 'menta', '🙂': 'rosa', '🧶': 'rosa', '🔒': 'ceu', '🗑️': 'rosa', '💵': 'menta', '💰': 'menta', '🐷': 'menta', '🛒': 'menta', '🥗': 'menta', '📈': 'menta', '🍩': 'menta', '🏠': 'menta', '👟': 'menta', '💳': 'menta',
  '💧': 'ceu', '🌙': 'ceu', '📊': 'ceu', '⏳': 'ceu', '💾': 'ceu', '📑': 'ceu', '🧭': 'ceu', '⏱️': 'ceu', '📆': 'ceu',
  '📚': 'lilas', '📖': 'lilas', '🔁': 'lilas', '✍️': 'lilas', '🧩': 'lilas', '🔖': 'lilas', '➕': 'lilas', '📅': 'lilas',
};
export const tomDe = (e: string): Tom => TOM_DE[e] || 'areia';
/** Ícone de linha que substitui cada emoji (visual mais limpo e consistente). */
export const ICONE_DE: Record<string, string> = {
  '⏭️': 'play-skip-forward-outline', '⏰': 'alarm-outline', '⏱️': 'stopwatch-outline', '⏳': 'hourglass-outline', '⚡': 'flash-outline', '✅': 'checkmark-done-outline',
  '✍️': 'create-outline', '✨': 'sparkles-outline', '➕': 'add-circle-outline', '⭐': 'star-outline', '🌙': 'moon-outline', '🌱': 'leaf-outline', '🌸': 'flower-outline',
  '🌷': 'flower-outline', '🍩': 'pie-chart-outline', '🎄': 'gift-outline', '🎨': 'color-palette-outline', '🎯': 'locate-outline', '🏆': 'trophy-outline', '🏠': 'home-outline',
  '🐷': 'wallet-outline', '👟': 'walk-outline', '💛': 'heart-outline', '💡': 'bulb-outline', '💧': 'water-outline', '💭': 'chatbubble-ellipses-outline', '💰': 'cash-outline',
  '💳': 'card-outline', '💵': 'cash-outline', '💾': 'save-outline', '📅': 'calendar-outline', '📆': 'calendar-number-outline', '📈': 'trending-up-outline', '📉': 'trending-down-outline',
  '📊': 'stats-chart-outline', '📑': 'documents-outline', '📖': 'book-outline', '📚': 'library-outline', '📝': 'document-text-outline', '📦': 'cube-outline',
  '🔁': 'repeat-outline', '🔒': 'lock-closed-outline', '🔔': 'notifications-outline', '🔖': 'bookmark-outline', '🗑️': 'trash-outline', '🗒️': 'reader-outline',
  '🗓️': 'calendar-clear-outline', '🙂': 'person-outline', '🚪': 'exit-outline', '🛑': 'hand-left-outline', '🛒': 'cart-outline', '🥗': 'nutrition-outline',
  '🧩': 'extension-puzzle-outline', '🧭': 'compass-outline', '🧮': 'calculator-outline', '🧰': 'construct-outline', '🧶': 'color-wand-outline', '🧾': 'receipt-outline',
  '🔥': 'flame-outline', '😴': 'bed-outline', '👆': 'hand-right-outline', '🪴': 'leaf-outline', '🏅': 'ribbon-outline', '📏': 'resize-outline',
};

