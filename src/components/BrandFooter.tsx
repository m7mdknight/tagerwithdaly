'use client';

import { useEffect, useRef } from 'react';

export default function BrandFooter() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const enforce = () => {
      if (!node.isConnected) return;
      node.style.display = '';
      node.style.visibility = 'visible';
      node.style.opacity = '1';
      node.removeAttribute('hidden');
    };

    enforce();

    const obs = new MutationObserver(() => {
      const hidden =
        node.style.display === 'none' ||
        node.style.visibility === 'hidden' ||
        node.style.opacity === '0' ||
        node.hasAttribute('hidden');
      if (hidden) enforce();
    });
    obs.observe(node, { attributes: true, attributeFilter: ['style', 'hidden', 'class'] });

    // Re-enforce if node removed
    const parent = node.parentElement;
    const removalObs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.removedNodes.forEach((n) => {
          if (n === node && parent) {
            parent.appendChild(node);
            enforce();
          }
        });
      }
    });
    if (parent) removalObs.observe(parent, { childList: true });

    return () => {
      obs.disconnect();
      removalObs.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      data-brand-footer="true"
      style={{ display: '', visibility: 'visible', opacity: 1 }}
      className="w-full text-center py-3 text-xs text-gray-500 border-t border-gray-200 bg-white"
    >
      Built by Mo Daly •{' '}
      <a
        href="https://iconicma.com"
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        iconicma.com
      </a>
    </div>
  );
}
