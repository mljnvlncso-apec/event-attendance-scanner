/* APEC Gala Entrance Scanner V15.8.0 — additive mobile layout hooks.
   These hooks are already integrated into index.html. Do not add this file as
   a second script unless you first remove the equivalent inline hooks.
*/

// Keep the active lane visible in the collapsed accordion summary.
const laneLabel = document.getElementById('currentLaneLabel');
const currentLaneLabels = {
  ALL: 'ALL CHECK-IN',
  CONTRACTOR: 'CONTRACTORS',
  COMMITTEE: 'COMMITTEE',
  ASSISTANCE: 'ASSISTANCE'
};

// Native <details> keeps the controls collapsed on first load.
const controlsDetails = document.getElementById('scannerControls');
if (controlsDetails) {
  controlsDetails.addEventListener('toggle', () => {
    const summary = controlsDetails.querySelector('summary');
    if (summary) {
      summary.setAttribute(
        'aria-label',
        controlsDetails.open
          ? 'Hide scanner controls and offline tools'
          : 'Show scanner controls and offline tools'
      );
    }
  });
}

// Called by setEntranceLane(mode) after laneMode is normalized.
function updateCurrentLaneSummary(mode) {
  if (laneLabel) laneLabel.textContent = currentLaneLabels[mode] || currentLaneLabels.ALL;
}

// Called only after Html5Qrcode.start() succeeds.
function collapseControlsAfterCameraStarts() {
  if (controlsDetails) controlsDetails.open = false;
}
