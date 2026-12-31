import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './board.css';
import './dojo.css';
import { App } from './App';

// Rule 24 fallback: prevent mobile long-press text selection and contextmenu outside inputs
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

document.addEventListener('selectstart', e => {
  if (!isEditableTarget(e.target)) e.preventDefault();
});

document.addEventListener('contextmenu', e => {
  if (!isEditableTarget(e.target)) e.preventDefault();
});

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
