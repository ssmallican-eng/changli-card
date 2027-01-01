// 名片的唯一資料來源：網頁預覽和 LINE Flex Message 都從這裡產生。
// 這個檔案會公開，不可放 Channel Secret 或任何金鑰。
window.CARD_DATA = {
  liffId: "2013515185-GmJlepyL",   // LINE LIFF ID，例如 1234567890-AbcdEfgh
  siteUrl: "https://ssmallican-eng.github.io/changli-card/",  // 正式網址，結尾要有 /
  altText: "倡利企業有限公司 電子名片",
  color: "#0B5D34",
  cards: [
    {
      image: "logo.png",
      imageAlt: "倡利企業有限公司 Logo",
      layout: "profile", // 上方深色區塊放 Logo、照片、姓名、職稱
      photo: "",         // 個人照片（正方形），留空就不顯示
      person: { name: "黃子嘉", jobTitle: "業務助理" },
      title: "PET 食品容器與瓶蓋製造",
      text: "從瓶胚、拉吹成型到射出成型，廠內一貫作業。",
      company: "倡利企業有限公司",
      rows: [
        { label: "電話", value: "04-8292924", uri: "tel:048292924" },
        { label: "Email", value: "goodjar88@yahoo.com.tw", webUri: "mailto:goodjar88@yahoo.com.tw" },
        { label: "地址", value: "彰化縣秀水鄉金陵村安南巷76號", uri: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("彰化縣秀水鄉金陵村安南巷76號") },
        { label: "統編", value: "24434478" }
      ],
      buttons: [
        { label: "加 LINE 詢價", uri: "https://lin.ee/PTLt40s", primary: true },
        { label: "撥打電話", uri: "tel:048292924" }
      ],
      shareButton: "轉傳這組名片"
    },
    {
      image: "jar.jpg",
      imageAlt: "90 口徑 PET 廣口瓶",
      imageMode: "cover",
      title: "PET 容器製造與客製",
      text: "瓶胚、拉吹成型到射出成型，廠內一貫作業。現有逾百款瓶型，容量 251cc 到 4 公升，也可以依產品規格開模。",
      rows: [],
      buttons: [
        { label: "看全部產品", uri: "https://www.chang-li.com.tw/products.html", primary: true },
        { label: "前往官網", uri: "https://www.chang-li.com.tw/" }
      ]
    },
    {
      image: "kimchi.jpg",
      imageAlt: "PET 泡菜罐 編號 702",
      imageMode: "cover",
      title: "PET 泡菜罐",
      text: "大口徑，泡菜、醬菜可以整株或整片放入。共五款，滿容量 423cc 到 1,200cc，適合冷藏與常溫醃漬物。",
      rows: [],
      buttons: [
        { label: "看泡菜罐規格", uri: "https://www.chang-li.com.tw/kimji.html", primary: true },
        { label: "看花生糖罐", uri: "https://www.chang-li.com.tw/peanut-candy-jar.html" }
      ]
    }
  ]
};

window.shareLink = function (data) {
  return data.liffId ? "https://liff.line.me/" + data.liffId + "?share=1" : "";
};

// 依 CARD_DATA 產生一則三張卡的 Flex Message。
window.buildFlex = function (data) {
  var ok = /^(https?|line|tel):/;
  function action(label, uri) {
    if (!ok.test(uri)) throw new Error("Flex 不支援這個連結：" + uri);
    return { type: "uri", label: label, uri: uri };
  }
  function imageUrl(src) {
    var url = new URL(src, data.siteUrl || location.href).href;
    if (!/^https:/.test(url)) throw new Error("圖片必須是 HTTPS：" + url);
    return url;
  }
  return {
    type: "flex",
    altText: data.altText,
    contents: {
      type: "carousel",
      contents: data.cards.map(function (c) {
        var profile = c.layout === "profile";
        var body = [{ type: "text", text: c.title, weight: "bold", size: "xl", color: "#17251D", wrap: true }];
        body.push({ type: "text", text: c.text, size: "sm", color: "#55635B", wrap: true });
        if (profile) {
          body.unshift({ type: "separator", color: data.color });
          body.push({ type: "text", text: c.company, weight: "bold", size: "md", color: "#17251D", wrap: true, margin: "lg" });
        }
        if (c.rows.length) {
          if (!profile) body.push({ type: "separator", margin: "lg" });
          c.rows.forEach(function (r) {
            var value = { type: "text", text: r.value, size: "sm", color: r.uri ? data.color : "#17251D", wrap: true, flex: 5 };
            if (r.uri) value.action = action(r.label, r.uri);
            body.push({ type: "box", layout: "baseline", spacing: "sm", contents: [
              { type: "text", text: r.label, size: "sm", color: "#55635B", flex: 2 }, value
            ] });
          });
        }
        var buttons = c.buttons.slice();
        if (c.shareButton && window.shareLink(data)) buttons.push({ label: c.shareButton, uri: window.shareLink(data) });
        var bubble = {
          type: "bubble",
          size: "mega",
          body: { type: "box", layout: "vertical", spacing: "md", contents: body },
          footer: { type: "box", layout: "vertical", spacing: "sm", contents: buttons.map(function (b) {
            var button = { type: "button", style: b.primary ? "primary" : "link", height: "sm", action: action(b.label, b.uri) };
            button.color = data.color;
            return button;
          }) }
        };
        if (profile) {
          var who = [{ type: "box", layout: "vertical", justifyContent: "center", flex: 5, contents: [
            { type: "text", text: c.person.name, weight: "bold", size: "xxl", color: "#FFFFFF", wrap: true },
            { type: "text", text: c.person.jobTitle, size: "md", color: "#DCEBE2", wrap: true }
          ] }];
          if (c.photo) who.unshift({ type: "image", url: imageUrl(c.photo), size: "full", aspectRatio: "1:1", aspectMode: "cover", flex: 3 });
          bubble.header = { type: "box", layout: "vertical", spacing: "lg", paddingAll: "20px", backgroundColor: data.color, contents: [
            { type: "box", layout: "vertical", backgroundColor: "#FFFFFF", cornerRadius: "8px", paddingAll: "10px", contents: [
              { type: "image", url: imageUrl(c.image), size: "full", aspectRatio: "30:7", aspectMode: "fit" }
            ] },
            { type: "box", layout: "horizontal", spacing: "lg", contents: who }
          ] };
        } else {
          bubble.hero = { type: "image", url: imageUrl(c.image), size: "full", aspectRatio: "4:3", aspectMode: c.imageMode, backgroundColor: "#FFFFFF" };
        }
        return bubble;
      })
    }
  };
};
