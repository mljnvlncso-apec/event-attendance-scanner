/* APEC Gala Entrance Scanner — mobile interaction helpers V15.9.0.
   This file is loaded before the main scanner script. It contains presentation
   helpers only; it does not access the bridge, IndexedDB, or attendance APIs.
*/
(function (window, document) {
  'use strict';
  const labels = {
    ALL: 'ALL CHECK-IN',
    CONTRACTOR: 'CONTRACTORS',
    COMMITTEE: 'COMMITTEE',
    ASSISTANCE: 'ASSISTANCE'
  };

  function reducedMotionPreferred() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  function vibrate(kind) {
    if (reducedMotionPreferred() || !window.navigator || typeof navigator.vibrate !== 'function') return false;
    const patterns = {
      verified: [24],
      success: [35, 35, 55],
      queued: [22, 30, 22],
      warning: [65]
    };
    try { return navigator.vibrate(patterns[kind] || [20]); }
    catch (e) { return false; }
  }

  function updateActiveLane(mode) {
    const select = document.getElementById('activeLaneSelect');
    if (select && select.value !== mode) select.value = mode;
    const label = document.getElementById('currentLaneLabel');
    if (label) label.textContent = labels[mode] || labels.ALL;
  }

  function setActiveScanControls(active) {
    const panel = document.getElementById('activeScanControls');
    if (!panel) return;
    panel.hidden = !active;
    panel.setAttribute('aria-hidden', active ? 'false' : 'true');
    if (!active) {
      const torch = document.getElementById('torchButton');
      if (torch) { torch.disabled = true; torch.textContent = 'TURN ON TORCH'; }
    }
  }

  function focusVerifiedGroup(panel, confirmButton) {
    if (!panel) return;
    const behavior = reducedMotionPreferred() ? 'auto' : 'smooth';
    window.requestAnimationFrame(function () {
      try { panel.scrollIntoView({ behavior: behavior, block: 'nearest', inline: 'nearest' }); } catch (e) {}
      if (confirmButton) {
        try { confirmButton.focus({ preventScroll: true }); }
        catch (e) { try { confirmButton.focus(); } catch (ignore) {} }
      }
    });
  }

  window.APECScannerMobile = {
    updateActiveLane: updateActiveLane,
    setActiveScanControls: setActiveScanControls,
    focusVerifiedGroup: focusVerifiedGroup,
    vibrate: vibrate,
    reducedMotionPreferred: reducedMotionPreferred
  };
})(window, document);
