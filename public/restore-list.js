/* Directory pages only. The static HTML shows the first colleges, unfiltered. When the address or this
   browser holds something else (a search, more results, saved enquiries), keep that part unseen until
   the app has put it in place, so the wrong list never flashes. */
(function () {
  try {
    var state = history.state && history.state.usr;
    if (
      !location.search &&
      !(state && state.show > 12) &&
      !localStorage.getItem('phoenix_college_applications_v1')
    ) return;
    var page = document.documentElement;
    page.setAttribute('data-restoring', '');
    // Been here before: leave room to scroll back to. No card is taller than 1000 pixels.
    if (state && state.show) page.style.setProperty('--restore-height', state.show * 1000 + 5000 + 'px');
    // If the app never starts, show the full list after all
    setTimeout(function () { page.removeAttribute('data-restoring'); }, 4000);
  } catch { /* storage may be blocked; the app copes */ }
})();
