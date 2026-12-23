// Small UI effects: copy buttons on code blocks, scroll to top, completion banner.

/** Text of a code block without its copy button. */
const codeText = (pre, btn) =>
  [...pre.childNodes].filter((node) => node !== btn).map((node) => node.textContent).join('');

/** Adds a "Copy" button to every code block that does not have one yet. */
export function initCopyButtons() {
  document.querySelectorAll('pre:not(.has-copy-btn)').forEach((pre) => {
    pre.classList.add('has-copy-btn', 'code-block-wrapper');
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.textContent = '📋 Copy';
    btn.addEventListener('click', () => {
      const code = pre.querySelector('code')?.textContent ?? codeText(pre, btn);
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = '✅ Copied!';
        setTimeout(() => (btn.textContent = '📋 Copy'), 2000);
      });
    });
    pre.style.position = 'relative';
    pre.appendChild(btn);
  });
}

export const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

/** Shows a "Day Complete" banner at the top of the lesson for five seconds. */
export function celebrateComplete() {
  const area = document.getElementById('dayContentArea');
  if (!area) return;
  const banner = document.createElement('div');
  banner.className = 'celebrate-banner anim-scale-in';
  banner.innerHTML = `
    <div style="font-size:var(--fs-xl);font-weight:800;color:var(--clr-green-light)">🎉 Day Complete!</div>
    <p style="font-size:var(--fs-sm);color:var(--txt-secondary);margin-top:0.5rem">
      Keep the momentum going — you're building something great!
    </p>
  `;
  area.insertBefore(banner, area.firstChild);
  setTimeout(() => banner.remove(), 5000);
}
