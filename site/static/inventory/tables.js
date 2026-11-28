document.querySelectorAll("tr[data-href]").forEach(row => {
  row.addEventListener("click", event => {
    if (!event.target.closest("a") && !window.getSelection().toString()) location.href = row.dataset.href;
  });
});
