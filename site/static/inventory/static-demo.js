/* Static presentation only: no requests or data writes. */
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const notice = document.querySelector('[data-demo-notice]');
    notice.textContent = 'Toto je proklikávací ukázka. Změny se neukládají; připojení backendu připravíme v dalším kroku.';
    notice.scrollIntoView({behavior: 'smooth', block: 'center'});
    notice.focus();
  });
});
