(() => {
  const button = document.querySelector('[data-copy-citation]');
  const status = document.querySelector('[data-copy-status]');
  const citation = document.querySelector('.bibtex-block code');

  // Local previews and browsers with restricted clipboard access may need this fallback.
  function copyWithSelection(text) {
    const focused = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:-9999px';
    document.body.appendChild(field);
    try {
      field.select();
      field.setSelectionRange(0, text.length);
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      focused?.focus({ preventScroll: true });
    }
  }

  button.addEventListener('click', async () => {
    const text = citation.textContent.trim();
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!copyWithSelection(text)) {
        status.textContent = 'Could not copy automatically. Select the citation and copy it manually.';
        return;
      }
    }
    status.textContent = 'Citation copied.';
  });

  button.closest('.citation-actions').hidden = false;
})();
