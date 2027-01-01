(function () {
  var data = window.CARD_DATA;
  var shareBtn = document.getElementById("share");
  var copyBtn = document.getElementById("copy");
  var statusEl = document.getElementById("status");

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function link(cls, text, uri) {
    var a = el("a", cls, text);
    a.href = uri;
    if (/^https?:/.test(uri)) a.rel = "noopener";
    return a;
  }
  function say(text) { statusEl.textContent = text; }

  data.cards.forEach(function (c) {
    var profile = c.layout === "profile";
    var card = el("article", "card" + (profile ? " profile" : ""));
    var img = el("img");
    img.src = c.image;
    img.alt = c.imageAlt;
    if (profile) {
      var head = el("div", "head");
      var logo = el("div", "logo");
      logo.appendChild(img);
      head.appendChild(logo);
      var who = el("div", "who");
      if (c.photo) {
        var photo = el("img");
        photo.src = c.photo;
        photo.alt = c.person.name;
        who.appendChild(photo);
      }
      var names = el("div");
      names.appendChild(el("h2", "", c.person.name));
      names.appendChild(el("p", "", c.person.jobTitle));
      who.appendChild(names);
      head.appendChild(who);
      card.appendChild(head);
    } else {
      img.className = "hero";
      img.style.objectFit = c.imageMode === "fit" ? "contain" : "cover";
      card.appendChild(img);
    }

    var body = el("div", "body");
    body.appendChild(el(profile ? "h3" : "h2", "", c.title));
    body.appendChild(el("p", "", c.text));
    if (profile) body.appendChild(el("h3", "company", c.company));
    if (c.rows.length) {
      var dl = el("dl");
      c.rows.forEach(function (r) {
        dl.appendChild(el("dt", "", r.label));
        var dd = el("dd");
        var uri = r.uri || r.webUri;
        dd.appendChild(uri ? link("", r.value, uri) : document.createTextNode(r.value));
        dl.appendChild(dd);
      });
      body.appendChild(dl);
    }
    card.appendChild(body);

    var actions = el("div", "actions");
    c.buttons.forEach(function (b) { actions.appendChild(link("btn" + (b.primary ? " primary" : ""), b.label, b.uri)); });
    if (c.shareButton && window.shareLink(data)) actions.appendChild(link("btn", c.shareButton, window.shareLink(data)));
    card.appendChild(actions);
    document.getElementById("cards").appendChild(card);
  });

  function code(err) {
    return "（錯誤：" + ((err && (err.code || err.message)) || "不明") + "）";
  }
  function offerCopy(text) {
    say(text);
    copyBtn.hidden = false;
  }
  copyBtn.addEventListener("click", function () {
    var url = window.shareLink(data) || data.siteUrl || location.href;
    if (!navigator.clipboard) return say("請手動複製：" + url);
    navigator.clipboard.writeText(url).then(
      function () { say("已複製名片網址，可以貼到 LINE。"); },
      function () { say("請手動複製：" + url); }
    );
  });

  if (!data.liffId) {
    shareBtn.disabled = true;
    say("預覽版：接上 LINE 之後才能分享。");
    return;
  }

  var ready = new Promise(function (resolve, reject) {
    var s = document.createElement("script");
    s.src = "https://static.line-scdn.net/liff/edge/2/sdk.js";
    s.charset = "utf-8";
    s.onload = resolve;
    s.onerror = function () { reject(new Error("LIFF SDK 載入失敗")); };
    document.head.appendChild(s);
  }).then(function () { return window.liff.init({ liffId: data.liffId }); });

  function share() {
    shareBtn.disabled = true;
    say("");
    return ready.then(function () {
      if (!liff.isLoggedIn()) {
        // redirectUri 必須以 Endpoint URL 開頭；登入回來後帶著 share=1 繼續。
        liff.login({ redirectUri: new URL("?share=1", data.siteUrl).href });
        return;
      }
      if (!liff.isApiAvailable("shareTargetPicker")) {
        offerCopy("這個環境不能直接分享。請更新 LINE，或複製網址貼給朋友。");
        return;
      }
      return liff.shareTargetPicker([window.buildFlex(data)], { isMultiple: true }).then(function (res) {
        say(res && res.status === "success" ? "名片已送出。" : "已取消，沒有送出名片。");
      });
    }).catch(function (err) {
      console.error(err);
      offerCopy("分享沒有成功。請重新整理再試，或複製網址貼給朋友。" + code(err));
    }).then(function () { shareBtn.disabled = false; });
  }

  shareBtn.addEventListener("click", share);
  // LIFF 會在 init 時還原網址參數，所以要等 init 完成後才判斷。
  ready.then(function () {
    if (new URLSearchParams(location.search).get("share") !== "1") return;
    if (!liff.isLoggedIn()) {
      say("請按下面的「分享到 LINE」，登入後選擇好友。");
    } else {
      // 先拿掉參數，重新整理時才不會又跳出分享畫面。
      history.replaceState(null, "", location.pathname);
      share();
    }
  }).catch(function (err) {
    console.error(err);
    offerCopy("LINE 功能載入失敗。請重新整理，或複製網址貼給朋友。" + code(err));
  });
})();
