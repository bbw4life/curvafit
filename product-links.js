(function installProductLinkResolver() {
  const promiseKey = '__curvafitProductDataPromise';

  function loadProducts() {
    if (!window[promiseKey]) {
      window[promiseKey] = fetch('/products.data.json')
        .then(response => {
          if (!response.ok) throw new Error(`Product data request failed: ${response.status}`);
          return response.json();
        });
    }
    return window[promiseKey];
  }

  function hydrateLinks(root) {
    const links = [];
    if (root.matches && root.matches('a[data-product-link-id]')) links.push(root);
    if (root.querySelectorAll) links.push(...root.querySelectorAll('a[data-product-link-id]'));
    if (!links.length) return;

    loadProducts()
      .then(products => {
        const byId = new Map(products.filter(product => !product.type).map(product => [String(product.id), product]));
        links.forEach(link => {
          const product = byId.get(String(link.dataset.productLinkId));
          if (product && product.url) link.href = product.url;
        });
      })
      .catch(error => console.error('[Product links] Unable to load product URLs:', error));
  }

  function start() {
    hydrateLinks(document);
    const observer = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(hydrateLinks));
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
