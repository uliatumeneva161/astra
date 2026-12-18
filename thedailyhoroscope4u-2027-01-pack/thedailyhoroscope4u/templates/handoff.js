/* mirrorreflect: opt-in handoff to the mirror domain.
   Same contract as mysticowl.net /widgets/mirrorreflect/v1/mirrorreflect.js:
   on the source host, exactly one case-sensitive utm_mirror=reflect waits 3,000 ms, shows the loading notice,
   then replaces the location with the fixed mirror destination. Every other query parameter and the hash travel
   along; only utm_mirror is removed. Missing, different or duplicate triggers leave the page alone. */
(() => {
  'use strict';

  const current = new URL(window.location.href);
  const destinations = %%DESTINATIONS%%;
  const sourcePath = current.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const triggers = current.searchParams.getAll('utm_mirror');
  const destinationPath = destinations[sourcePath];
  if (
    !%%HOSTS%%.includes(current.hostname) ||
    !destinationPath || triggers.length !== 1 || triggers[0] !== 'reflect' ||
    document.getElementById('mirrorreflect')
  ) return;

  // The destination host is fixed here. Query parameters cannot select it.
  const destination = new URL(destinationPath, %%MIRROR_ORIGIN%%);
  destination.search = current.search;
  destination.searchParams.delete('utm_mirror');
  destination.hash = current.hash;

  // One self-contained notice; Shadow DOM keeps page CSS out of it.
  const host = document.createElement('div');
  host.id = 'mirrorreflect';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      dialog {
        box-sizing: border-box; width: min(440px, calc(100vw - 32px));
        max-height: calc(100dvh - 32px); margin: auto; padding: 36px 28px;
        overflow: auto; border: 2px solid #F7B84B; border-radius: 24px;
        background: #FFF8EE; color: #10162F; text-align: center;
        box-shadow: 0 24px 80px #10162F66;
        font: 16px/1.5 Arial, Helvetica, sans-serif;
      }
      dialog:focus { outline: none; }
      dialog::backdrop { background: #10162Fbd; backdrop-filter: blur(6px); }
      .orbit {
        box-sizing: border-box; width: 54px; height: 54px; margin: 0 auto 24px;
        border: 3px solid #F7B84B55; border-top-color: #4A244E;
        border-radius: 50%; animation: turn 1.4s linear infinite;
      }
      h2 { margin: 0; font: bold clamp(24px, 6vw, 30px)/1.2 Arial, Helvetica, sans-serif; }
      @keyframes turn { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .orbit { animation: none; } }
    </style>
    <dialog aria-labelledby="mirrorreflect-title" tabindex="-1">
      <div class="orbit" aria-hidden="true"></div>
      <h2 id="mirrorreflect-title">Loading your personalized experience</h2>
    </dialog>
  `;
  document.body.append(host);
  const dialog = shadow.querySelector('dialog');
  let firstFrame;
  let redirectFrame;
  let timer;
  const cancelRedirect = () => {
    window.clearTimeout(timer);
    window.cancelAnimationFrame(firstFrame);
    window.cancelAnimationFrame(redirectFrame);
    document.removeEventListener('mirrorreflect:cancel', cancelRedirect);
    host.remove();
  };
  document.addEventListener('mirrorreflect:cancel', cancelRedirect, { once: true });
  timer = window.setTimeout(() => {
    if (window.location.pathname !== current.pathname) {
      cancelRedirect();
      return;
    }
    dialog.showModal();
    // Let the notice paint for one frame before handing off.
    firstFrame = window.requestAnimationFrame(() => {
      redirectFrame = window.requestAnimationFrame(() => {
        if (window.location.pathname !== current.pathname) {
          cancelRedirect();
          return;
        }
        // Replace the source entry so Back does not restart the handoff.
        window.location.replace(destination.href);
      });
    });
  }, 3000);
  // Escape's cancel event is synchronous; close can arrive on a later task.
  dialog.addEventListener('cancel', cancelRedirect, { once: true });
  dialog.addEventListener('close', () => {
    cancelRedirect();
  }, { once: true });
})();
