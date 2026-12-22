import './styles.css';

/** @typedef {'loading' | 'empty' | 'error' | 'stale' | 'data'} WidgetState */

const app = document.querySelector('#app');
const panels = Object.fromEntries(
    [...document.querySelectorAll('[data-state]')].map((panel) => [panel.dataset.state, panel]),
);

/** @param {WidgetState} state */
function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        panel.classList.toggle('is-visible', name === state);
        panel.setAttribute('aria-hidden', String(name !== state));
    }
}

function syncTheme() {
    const title = document.querySelector('.widget-title');
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue('--brand-blue').trim();
    if (title && themeColor) title.style.color = themeColor;
}

// Static content is available immediately; no connector or external data is used.
showState('data');
syncTheme();

const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
mediaQuery.addEventListener?.('change', syncTheme);
const themeObserver = new MutationObserver(syncTheme);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

for (const button of document.querySelectorAll('[data-action]')) {
    button.addEventListener('click', () => showState('data'));
}

// This static title does not represent an instrument, but safely accepts optional instrument context.
if (typeof window.fdc3 !== 'undefined') {
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                if (context?.type !== 'fdc3.instrument') return;
                const ticker = context.id?.ticker;
                if (typeof ticker === 'string' && ticker.length > 0 && ticker.length <= 32) {
                    app.dataset.contextTicker = ticker;
                }
            } catch {
                // Ignore malformed context; this widget remains a static title card.
            }
        });
    } catch {
        // FDC3 is optional in preview and standalone environments.
    }
}
