/* ============================================================================
   WAITLIST FORM  (assets/waitlist.js)
   ----------------------------------------------------------------------------
   Sends the S3 waitlist form to a free form service (Formspree) so the site
   doesn't need a server.

   TO TURN IT ON: put your Formspree address in the form's data-endpoint,
   e.g. <form id="waitlist" data-endpoint="https://formspree.io/f/abcdwxyz">
   Until then, the form shows a short "opening soon" note instead.
   ========================================================================== */

(function () {
  const form = document.getElementById('waitlist');
  if (!form) return;

  const endpoint = (form.dataset.endpoint || '').trim();
  const status   = document.getElementById('waitlist-status');
  const button   = form.querySelector('button');

  function showStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle('error', !!isError);
  }

  // Not connected yet: show a friendly note and disable the button.
  if (!endpoint) {
    button.disabled = true;
    showStatus('The waitlist opens very soon. Check back in a few days!');
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    showStatus('Adding you…');

    try {
      const response = await fetch(endpoint, {
        method:  'POST',
        body:    new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        form.reset();
        showStatus("You're on the list! We'll email you when the S3 is ready.");
      } else {
        showStatus('Something went wrong. Please try again in a minute.', true);
        button.disabled = false;
      }
    } catch (e) {
      showStatus("Couldn't connect. Check your internet and try again.", true);
      button.disabled = false;
    }
  });
})();
