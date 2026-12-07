import { $ } from '../core/dom.js';
import { toast } from '../core/ui.js';

async function shareLink(url, text) {
  const data = { title: 'Вдох', text, url };
  if (navigator.share) { try { await navigator.share(data); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована. Её можно вставить в любой мессенджер.'); }
  catch (e) { toast('Скопируй ссылку из адресной строки: ' + url); }
}

$('#shareBtn').addEventListener('click', () => shareLink(location.origin + '/', 'Здесь можно остановиться и подышать. Подумалось о тебе.'));
