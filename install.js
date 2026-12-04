// 📲 安裝到手機（工地小幫手系列共用：缺失改善系統、工程數量計算機各放一份，內容一樣）
// 用法：任何按鈕加 data-install 屬性就會變成「安裝到手機」按鈕（畫面重畫也沒關係）。
//  - 安卓 Chrome／Edge（有 beforeinstallprompt）：一鍵安裝
//  - iPhone／iPad：蘋果不讓網頁自己安裝 → 跳圖解（分享 → 加入主畫面 → 加入）
//  - LINE、FB 等 App 裡開的網頁：不能安裝 → 教他用 Safari／Chrome 打開（LINE 可直接跳外部瀏覽器）
//  - 已經從桌面打開（standalone）或電腦上不能裝：按鈕自動藏起來
'use strict';
(function () {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);
  const isLine = /\bLine\//i.test(ua);
  const inApp = isLine || /FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|Messenger/i.test(ua);
  const iosOther = isIOS && /CriOS|FxiOS|EdgiOS/.test(ua);   // iPhone 上的 Chrome／Firefox／Edge
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let deferred = null, installed = false;
  const root = document.documentElement;
  // 能不能顯示按鈕：從桌面打開的不顯示；電腦（非手機）只有瀏覽器支援安裝時才顯示
  function refresh() {
    const show = !standalone() && !installed && (deferred || isIOS || isAndroid || inApp);
    root.classList.toggle('pwa-noinstall', !show);
  }
  const css = document.createElement('style');
  css.textContent = `
html.pwa-noinstall [data-install]{display:none!important}
.pwa-ov{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom));font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif}
.pwa-ov.arr{padding-bottom:calc(64px + env(safe-area-inset-bottom))}
.pwa-ov.top{align-items:flex-start;padding-top:calc(12px + env(safe-area-inset-top))}
.pwa-sh{background:#fffdf8;color:#1f1a12;width:100%;max-width:440px;border-radius:18px;padding:18px 18px 14px;box-shadow:0 10px 40px rgba(0,0,0,.4);max-height:85vh;overflow:auto}
.pwa-sh h3{margin:0 0 4px;font-size:19px}.pwa-sh .m{color:#6e6353;font-size:14px;margin:0 0 10px}
.pwa-st{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:16px;line-height:1.5}
.pwa-st i{flex:none;width:26px;height:26px;border-radius:50%;background:var(--install-accent,#b8862b);color:#fff;font-style:normal;font-weight:bold;display:flex;align-items:center;justify-content:center;font-size:15px;margin-top:1px}
.pwa-st b{color:var(--install-accent,#9a6b14)}
.pwa-st svg{width:22px;height:22px;vertical-align:-5px;margin:0 2px;stroke:#0a84ff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pwa-st small{display:block;color:#6e6353;font-size:13px}
.pwa-bt{display:block;width:100%;margin-top:8px;padding:12px;border:0;border-radius:12px;font:inherit;font-size:16px;font-weight:bold;cursor:pointer;background:var(--install-accent,#b8862b);color:#fff}
.pwa-bt.g{background:#eee7d8;color:#1f1a12}
.pwa-sh .ios{display:inline-flex;align-items:center;justify-content:center;vertical-align:-7px;margin:0 3px;width:30px;height:30px;border-radius:50%;background:#e9e9ee;color:#1c1c1e}
.pwa-sh .ios svg{width:18px;height:18px;margin:0;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:0}
.pwa-sh .ios.sq{border-radius:8px;background:none;width:24px;height:24px}.pwa-sh .ios.sq svg{width:24px;height:24px}
.pwa-sh .ios.add{width:auto;height:26px;padding:0 12px;border-radius:13px;background:#0a84ff;color:#fff;font-weight:bold;font-size:14px;vertical-align:-5px}
.pwa-ar{position:fixed;left:50%;bottom:calc(4px + env(safe-area-inset-bottom));transform:translateX(-50%);font-size:44px;color:#fff;text-shadow:0 2px 8px #000;z-index:10000;animation:pwaB 1s ease-in-out infinite;pointer-events:none}
@keyframes pwaB{50%{transform:translate(-50%,10px)}}`;
  (document.head || root).appendChild(css);
  // iPhone Safari 畫面上真的長這樣的按鈕（照使用者 2026-12-04 實際操作截圖：≡ → 分享 → 檢視較多 → 加入主畫面 → 加入）
  const IOS = {
    menu: '<span class="ios"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg></span>',
    share: '<span class="ios"><svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M7 10H5v11h14V10h-2"/></svg></span>',
    more: '<span class="ios"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span>',
    add: '<span class="ios sq"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg></span>',
    ok: '<span class="ios add">加入</span>'
  };
  const st = (n, h) => `<div class="pwa-st"><i>${n}</i><div>${h}</div></div>`;
  function close() { document.querySelectorAll('.pwa-ov,.pwa-ar').forEach(e => e.remove()); }
  function sheet(html, opt) {
    close();
    const ov = document.createElement('div');
    ov.className = 'pwa-ov' + (opt && opt.top ? ' top' : '') + (opt && opt.arrow ? ' arr' : '');   // 有箭頭就往上留位置
    ov.innerHTML = `<div class="pwa-sh">${html}<button class="pwa-bt g" data-pwa-close>知道了</button></div>`;
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-pwa-close]')) close(); });
    document.body.appendChild(ov);
    if (opt && opt.arrow) { const a = document.createElement('div'); a.className = 'pwa-ar'; a.textContent = '⬇'; if (opt.arrowLeft) a.style.left = opt.arrowLeft; document.body.appendChild(a); }
    return ov;
  }
  const url = () => location.href.split('#')[0];
  async function copyUrl(btn) {
    try { await navigator.clipboard.writeText(url()); btn.textContent = '✅ 已複製，貼到 Safari／Chrome 打開'; }
    catch (e) { prompt('複製這個網址，貼到 Safari／Chrome 打開：', url()); }
  }
  function guide() {
    const name = document.title.replace(/｜.*$/, '').replace(/[<>&"]/g, '');
    if (inApp) {
      const ov = sheet(`<h3>📲 先用瀏覽器打開</h3><p class="m">${isLine ? 'LINE' : '這個 App'} 裡面開的網頁不能放到桌面。</p>
        ${st(1, isLine ? '按下面的「用瀏覽器打開」' : `點右上角「⋯」→ 選<b>「用瀏覽器開啟」</b>（或「在 ${isIOS ? 'Safari' : 'Chrome'} 中開啟」）`)}
        ${st(2, '打開後再按一次<b>「📲 安裝到手機」</b>')}
        ${isLine ? '<button class="pwa-bt" data-pwa-ext>用瀏覽器打開</button>' : ''}
        <button class="pwa-bt g" data-pwa-copy>📋 複製網址</button>`);
      const ext = ov.querySelector('[data-pwa-ext]');
      if (ext) ext.onclick = () => { const u = new URL(url()); u.searchParams.set('openExternalBrowser', '1'); location.href = u.toString(); };
      ov.querySelector('[data-pwa-copy]').onclick = e => copyUrl(e.currentTarget);
      return;
    }
    if (isIOS && !iosOther) {
      if (isIPad) {
        sheet(`<h3>📲 放到 iPad 桌面</h3><p class="m">蘋果不能一鍵安裝，照下面做一次就好（約 10 秒）。</p>
          ${st(1, `點 Safari <b>右上角</b>的「分享」${IOS.share}`)}
          ${st(2, `往下滑，點<b>「加入主畫面」</b>${IOS.add}`)}
          ${st(3, `按右上角${IOS.ok}，桌面就會出現「${name}」`)}`, { top: true });
        return;
      }
      sheet(`<h3>📲 放到 iPhone 桌面</h3><p class="m">蘋果不能一鍵安裝，照下面做一次就好（約 15 秒）。</p>
        ${st(1, `點最下面網址列<b>左邊</b>的${IOS.menu}<small>下面的箭頭指的就是它</small>`)}
        ${st(2, `點<b>「分享」</b>${IOS.share}`)}
        ${st(3, `點右下角<b>「檢視較多」</b>${IOS.more}`)}
        ${st(4, `點<b>「加入主畫面」</b>${IOS.add}`)}
        ${st(5, `按右上角藍色的${IOS.ok}，桌面就會出現「${name}」`)}
        <p class="m" style="margin-top:10px">舊版 iPhone（最下面有一排按鈕、沒有 ≡）：直接點最下面中間的「分享」${IOS.share}，再從第 3 步做（沒有「檢視較多」就往下滑找「加入主畫面」）。</p>`, { arrow: true, arrowLeft: '26%' });
      return;
    }
    if (isIOS) {
      sheet(`<h3>📲 放到 iPhone 桌面</h3>
        ${st(1, `點網址列右邊的「分享」${IOS.share}`)}
        ${st(2, `點<b>「加入主畫面」</b>${IOS.add}<small>找不到的話，請改用 Safari 打開這個網址再做一次</small>`)}
        ${st(3, `按${IOS.ok}`)}
        <button class="pwa-bt g" data-pwa-copy>📋 複製網址</button>`).querySelector('[data-pwa-copy]').onclick = e => copyUrl(e.currentTarget);
      return;
    }
    if (isAndroid) {
      sheet(`<h3>📲 放到手機桌面</h3>
        ${st(1, '點瀏覽器右上角<b>「⋮」</b><small>三星瀏覽器：點右下角「≡」</small>')}
        ${st(2, '點<b>「安裝應用程式」</b>或<b>「加到主畫面」</b>')}
        ${st(3, '再按<b>「安裝」</b>或<b>「新增」</b>')}`, { top: true });
      return;
    }
    sheet(`<h3>📲 安裝到電腦</h3>${st(1, '點網址列右邊的安裝圖示，或瀏覽器選單 →<b>「安裝」</b>')}`);
  }
  async function install() {
    if (deferred) {
      const d = deferred; deferred = null;
      try { d.prompt(); await d.userChoice; } catch (e) { guide(); }
      refresh(); return;
    }
    guide();
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refresh(); });
  window.addEventListener('appinstalled', () => { deferred = null; installed = true; close(); refresh(); });   // 裝好了，這個分頁也不用再顯示
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-install]'); if (b) { e.preventDefault(); install(); } });
  refresh();

  // ── 有新版就提醒（手機 App 關掉常常只是暫停，不會重新讀網頁）──
  // 回到畫面時跟伺服器拿最新的網頁比版本號（缺失改善：VERSION = 'vN'；計算機：版本 vN），不一樣就在上面出現「有新版本」橫條，點了才重新整理（不會打斷正在填的東西）
  const verOf = t => { const m = String(t).match(/VERSION = '(v\d+)'|版本 (v\d+)/); return m ? m[1] || m[2] : ''; };
  let lastCheck = 0;
  async function checkUpdate() {
    if (Date.now() - lastCheck < 60000 || !navigator.onLine) return;
    lastCheck = Date.now();
    try {
      const mine = verOf(root.outerHTML);
      if (!mine) return;
      const r = await fetch(location.href.split('#')[0], { cache: 'no-store' });
      if (!r.ok) return;
      const theirs = verOf(await r.text());
      if (theirs && theirs !== mine) showUpdate(theirs);
    } catch (e) {}   // 沒網路就算了
  }
  function showUpdate(v) {
    if (document.querySelector('.pwa-up')) return;
    const b = document.createElement('div');
    b.className = 'pwa-up';
    b.textContent = '🔄 有新版本 ' + v + '，點這裡更新';
    b.onclick = async () => {
      b.textContent = '更新中…';
      try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) {}
      location.reload();
    };
    document.body.appendChild(b);
  }
  css.textContent += `.pwa-up{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9998;background:var(--install-accent,#b8862b);color:#fff;font:bold 15px "Microsoft JhengHei","PingFang TC",sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.35);cursor:pointer;white-space:nowrap}`;
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]updtest/.test(location.search);
  if (!isLocal && location.protocol.startsWith('http')) {
    setTimeout(checkUpdate, 4000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
  }
  window.InstallApp = { install, guide, refresh, checkUpdate };
})();
