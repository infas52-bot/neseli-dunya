/* Neşeli Dünya 🌈 — uygulama mantığı */
(function () {
  "use strict";

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ================= Ayarlar (kayıtlı) ================= */
  var ayar = { ses: true, sakin: false, buyuk: false, isim: "", yildiz: 0 };
  try {
    var kayit = JSON.parse(localStorage.getItem("neseliDunya") || "{}");
    for (var k in ayar) if (kayit[k] !== undefined) ayar[k] = kayit[k];
  } catch (e) {}
  function kaydet() {
    try { localStorage.setItem("neseliDunya", JSON.stringify(ayar)); } catch (e) {}
  }

  var btnSes = $("#btnSes"), btnSakin = $("#btnSakin"), btnBuyuk = $("#btnBuyuk");
  function ayarlariUygula() {
    document.body.classList.toggle("sakin", ayar.sakin);
    document.body.classList.toggle("buyuk-yazi", ayar.buyuk);
    btnSes.textContent = ayar.ses ? "🔊" : "🔇";
    btnSes.setAttribute("aria-pressed", String(ayar.ses));
    $("#yildizRozet").textContent = "⭐ " + ayar.yildiz;
    var ad = ayar.isim ? ayar.isim : "";
    $("#selam").textContent = ad ? ("Merhaba " + ad + "! 👋") : "Merhaba! 👋";
    $("#isimGiris").value = ad;
  }
  btnSes.addEventListener("click", function () { ayar.ses = !ayar.ses; if (!ayar.ses) Ses.durdur(); kaydet(); ayarlariUygula(); });
  btnSakin.addEventListener("click", function () { ayar.sakin = !ayar.sakin; kaydet(); ayarlariUygula(); });
  btnBuyuk.addEventListener("click", function () { ayar.buyuk = !ayar.buyuk; kaydet(); ayarlariUygula(); });
  $("#isimKaydet").addEventListener("click", function () {
    ayar.isim = $("#isimGiris").value.trim();
    kaydet(); ayarlariUygula();
    konfeti(30);
  });
  $("#isimGiris").addEventListener("keydown", function (e) {
    if (e.key === "Enter") $("#isimKaydet").click();
  });

  /* ================= Sesler (WebAudio) ================= */
  var Ses = {
    ctx: null, sesZam: null, yagmurKaynak: null,
    hazirla: function () {
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    ton: function (freq, sure, tur, guc, gecikme) {
      if (!ayar.ses) return;
      var ctx = this.hazirla(); if (!ctx) return;
      var t = ctx.currentTime + (gecikme || 0);
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = tur || "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(guc || 0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + sure + 0.05);
    },
    basari: function () {
      this.ton(523.25, .18, "sine", .12, 0);
      this.ton(659.25, .18, "sine", .12, .12);
      this.ton(783.99, .3, "sine", .12, .24);
    },
    hata: function () { this.ton(220, .25, "triangle", .1, 0); },
    zafer: function () {
      var n = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      for (var i = 0; i < n.length; i++) this.ton(n[i], .22, "sine", .12, i * .13);
    },
    notalar: function () {
      if (!ayar.ses) return;
      this.durdur();
      var notalar = [261.63, 293.66, 329.63, 392, 440, 523.25];
      var self = this;
      this.sesZam = setInterval(function () {
        self.ton(notalar[Math.floor(Math.random() * notalar.length)], 1.6, "sine", .06);
      }, 1300);
    },
    yagmur: function () {
      if (!ayar.ses) return;
      this.durdur();
      var ctx = this.hazirla(); if (!ctx) return;
      var boyut = ctx.sampleRate * 2;
      var tampon = ctx.createBuffer(1, boyut, ctx.sampleRate);
      var d = tampon.getChannelData(0);
      for (var i = 0; i < boyut; i++) d[i] = (Math.random() * 2 - 1) * .4;
      var kaynak = ctx.createBufferSource();
      kaynak.buffer = tampon; kaynak.loop = true;
      var filtre = ctx.createBiquadFilter();
      filtre.type = "lowpass"; filtre.frequency.value = 900;
      var g = ctx.createGain(); g.gain.value = .07;
      kaynak.connect(filtre); filtre.connect(g); g.connect(ctx.destination);
      kaynak.start();
      this.yagmurKaynak = kaynak;
    },
    durdur: function () {
      if (this.sesZam) { clearInterval(this.sesZam); this.sesZam = null; }
      if (this.yagmurKaynak) { try { this.yagmurKaynak.stop(); } catch (e) {} this.yagmurKaynak = null; }
    }
  };
  $("#btnNotala").addEventListener("click", function () { Ses.notalar(); });
  $("#btnYagmur").addEventListener("click", function () { Ses.yagmur(); });
  $("#btnSesDurdur").addEventListener("click", function () { Ses.durdur(); });

  /* ================= Konuşma ================= */
  function soyle(metin) {
    if (!ayar.ses || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(metin);
    u.lang = "tr-TR";
    u.rate = 0.92;
    speechSynthesis.speak(u);
  }

  /* ================= Konfeti & yıldız ================= */
  var renkler = ["#f6d860", "#f0997a", "#8fc1e3", "#a8d8c5", "#c9b8e8", "#ee7d9a"];
  function konfeti(adet) {
    var alan = $("#konfetiAlan");
    for (var i = 0; i < (adet || 40); i++) {
      var c = document.createElement("div");
      c.className = "konfeti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = renkler[Math.floor(Math.random() * renkler.length)];
      c.style.animationDuration = (2 + Math.random() * 2) + "s";
      c.style.animationDelay = (Math.random() * .6) + "s";
      alan.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 4600); })(c);
    }
  }
  function yildizEkle(n) {
    ayar.yildiz += n;
    kaydet(); ayarlariUygula();
    konfeti(35);
    Ses.zafer();
  }

  /* ================= Sayfa geçişi ================= */
  var bolumler = $$("main section");
  function git(id) {
    bolumler.forEach(function (b) { b.classList.toggle("aktif", b.id === id); });
    var s = $("#" + id);
    if (s) s.scrollIntoView({ behavior: "smooth" });
    if (id !== "oyunlar") oyunHubGoster();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-git]");
    if (b) git(b.getAttribute("data-git"));
  });

  /* ================= AAC panosu ================= */
  var aacTiles = [
    { g: "💧", m: "Su içmek istiyorum." },
    { g: "🚻", m: "Tuvalete gitmek istiyorum." },
    { g: "🍎", m: "Karnım aç, yemek istiyorum." },
    { g: "🎮", m: "Oyun oynamak istiyorum." },
    { g: "🤗", m: "Sarılmak istiyorum." },
    { g: "😴", m: "Yorgunum, dinlenmek istiyorum." },
    { g: "🆘", m: "Yardım isterim lütfen." },
    { g: "🤕", m: "Bir yerim ağrıyor." },
    { g: "🔇", m: "Çok gürültü var, sakin olsun." },
    { g: "⏸️", m: "Bir ara vermem lazım." },
    { g: "👍", m: "Evet." },
    { g: "👎", m: "Hayır." }
  ];
  var aacGrid = $("#aacGrid"), aacYazi = $("#aacYazi"), sonMetin = "";
  aacTiles.forEach(function (t) {
    var b = document.createElement("button");
    b.className = "aac-tile";
    b.innerHTML = '<span class="gorsel">' + t.g + '</span>' + t.m.replace(".", "");
    b.addEventListener("click", function () {
      sonMetin = t.m;
      aacYazi.textContent = t.g + " " + t.m;
      soyle(t.m);
    });
    aacGrid.appendChild(b);
  });
  $("#aacTekrar").addEventListener("click", function () { if (sonMetin) soyle(sonMetin); });
  $("#aacIptal").addEventListener("click", function () {
    sonMetin = "";
    aacYazi.textContent = "👆 Bir resme dokun";
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  });

  /* ================= Oyun: Eşleştirme ================= */
  var esKartlar = [
    { g: "🐶", ad: "Köpek" }, { g: "🐱", ad: "Kedi" }, { g: "🍎", ad: "Elma" },
    { g: "🚗", ad: "Araba" }, { g: "☀️", ad: "Güneş" }, { g: "🐟", ad: "Balık" },
    { g: "🌸", ad: "Çiçek" }, { g: "🎈", ad: "Balon" }
  ];
  var esSoru = $("#esSoru"), esAlan = $("#esAlan"), esTebrik = $("#esTebrik");
  var esHedef = null, esSirada = 0;
  function esYeniTur() {
    var karisik = esKartlar.slice().sort(function () { return Math.random() - .5; }).slice(0, 3);
    esHedef = karisik[Math.floor(Math.random() * karisik.length)];
    esSoru.textContent = esHedef.g + "  Hangisi bu?";
    esAlan.innerHTML = "";
    karisik.sort(function () { return Math.random() - .5; }).forEach(function (k) {
      var b = document.createElement("button");
      b.className = "es";
      b.innerHTML = '<span class="gorsel">' + k.g + '</span>' + k.ad;
      b.addEventListener("click", function () { esSec(b, k); });
      esAlan.appendChild(b);
    });
  }
  function esSec(btn, k) {
    if (k.ad === esHedef.ad) {
      btn.classList.add("tamam");
      esSirada++;
      Ses.basari();
      if (esSirada >= 5) {
        esTebrik.textContent = "🎉 5 soruda da harikasın! +5 ⭐";
        yildizEkle(5);
        esSoru.textContent = "🏆 Bitti!";
        esAlan.innerHTML = "";
      } else {
        esTebrik.textContent = "🎉 Doğru! " + esSirada + "/5";
        setTimeout(esYeniTur, 900);
      }
    } else {
      btn.classList.add("yanlis");
      Ses.hata();
      esTebrik.textContent = "🤔 Tekrar dene, yapabilirsin!";
      setTimeout(function () { btn.classList.remove("yanlis"); }, 450);
    }
  }
  $("#esYeni").addEventListener("click", function () { esSirada = 0; esTebrik.textContent = ""; esYeniTur(); });

  /* ================= Oyun: Hafıza ================= */
  var hafizaEmojiler = ["🐶", "🐱", "🦋", "🌟", "🚗", "🍓"];
  var hafizaGrid = $("#hafizaGrid"), hafizaTebrik = $("#hafizaTebrik");
  var hBirinci = null, hKilit = false, hBulunan = 0;
  function hafizaYeni() {
    hBirinci = null; hKilit = false; hBulunan = 0;
    hafizaTebrik.textContent = "";
    hafizaGrid.innerHTML = "";
    var dest = hafizaEmojiler.concat(hafizaEmojiler).sort(function () { return Math.random() - .5; });
    dest.forEach(function (emo) {
      var b = document.createElement("button");
      b.className = "hafiza-kart";
      b.setAttribute("aria-label", "Gizli kart");
      b.innerHTML =
        '<div class="hafiza-ic">' +
        '<div class="hafiza-yuz hafiza-on">❓</div>' +
        '<div class="hafiza-yuz hafiza-arka">' + emo + '</div>' +
        '</div>';
      b.dataset.emo = emo;
      b.addEventListener("click", function () { kartSec(b); });
      hafizaGrid.appendChild(b);
    });
  }
  function kartSec(kart) {
    if (hKilit || kart.classList.contains("bulundu") || kart.classList.contains("acik")) return;
    kart.classList.add("acik");
    Ses.ton(440, .12, "sine", .08);
    if (!hBirinci) { hBirinci = kart; return; }
    if (hBirinci.dataset.emo === kart.dataset.emo) {
      hBirinci.classList.add("bulundu");
      kart.classList.add("bulundu");
      hBirinci.classList.remove("acik");
      kart.classList.remove("acik");
      hBirinci = null;
      hBulunan++;
      Ses.basari();
      hafizaTebrik.textContent = "🎉 Eşleşti! " + hBulunan + "/6 çift";
      if (hBulunan === 6) {
        hafizaTebrik.textContent = "🏆 Tüm çiftleri buldun! +5 ⭐";
        yildizEkle(5);
      }
    } else {
      hKilit = true;
      var bir = hBirinci;
      hBirinci = null;
      setTimeout(function () {
        bir.classList.remove("acik");
        kart.classList.remove("acik");
        hKilit = false;
      }, 800);
      Ses.hata();
    }
  }
  $("#hafizaYeni").addEventListener("click", hafizaYeni);

  /* ================= Oyun: Renkler ================= */
  var renkler2 = [
    { ad: "KIRMIZI", hex: "#e2574c" },
    { ad: "MAVİ", hex: "#4d90d9" },
    { ad: "SARI", hex: "#f2c94c" },
    { ad: "YEŞİL", hex: "#5bb98c" },
    { ad: "MOR", hex: "#9b6fd4" },
    { ad: "TURUNCU", hex: "#f2913d" }
  ];
  var renkSoru = $("#renkSoru"), renkAlan = $("#renkAlan"), renkTebrik = $("#renkTebrik");
  var renkHedef = null, renkSirada = 0;
  function renkYeniTur() {
    var karisik = renkler2.slice().sort(function () { return Math.random() - .5; }).slice(0, 4);
    renkHedef = karisik[Math.floor(Math.random() * karisik.length)];
    renkSoru.textContent = "Hangisi " + renkHedef.ad + "?";
    soyle(renkHedef.ad + " rengi hangisi?");
    renkAlan.innerHTML = "";
    karisik.forEach(function (r) {
      var b = document.createElement("button");
      b.className = "renk-btn";
      b.innerHTML = '<span class="renk-damla" style="background:' + r.hex + '"></span>' + r.ad;
      b.addEventListener("click", function () { renkSec(b, r); });
      renkAlan.appendChild(b);
    });
  }
  function renkSec(btn, r) {
    if (r.ad === renkHedef.ad) {
      btn.classList.add("tamam");
      renkSirada++;
      Ses.basari();
      if (renkSirada >= 5) {
        renkTebrik.textContent = "🎉 Renkleri harika biliyorsun! +5 ⭐";
        yildizEkle(5);
        renkSoru.textContent = "🏆 Bitti!";
        renkAlan.innerHTML = "";
      } else {
        renkTebrik.textContent = "🎉 Doğru! " + renkSirada + "/5";
        setTimeout(renkYeniTur, 1200);
      }
    } else {
      btn.classList.add("yanlis");
      Ses.hata();
      renkTebrik.textContent = "🤔 Tekrar dinle: " + renkHedef.ad;
      setTimeout(function () { btn.classList.remove("yanlis"); }, 450);
    }
  }
  $("#renkYeni").addEventListener("click", function () { renkSirada = 0; renkTebrik.textContent = ""; renkYeniTur(); });

  /* ================= Oyun: Sayılar ================= */
  var sayiGorsel = $("#sayiGorsel"), sayiAlan = $("#sayiAlan"), sayiTebrik = $("#sayiTebrik");
  var sayiDogru = null, sayiSirada = 0;
  function sayiYeniTur() {
    sayiDogru = 1 + Math.floor(Math.random() * 9);
    var emojiler = ["🍎", "⭐", "🎈", "🐠", "🍪", "🦋"];
    var emo = emojiler[Math.floor(Math.random() * emojiler.length)];
    var gorsel = "";
    for (var i = 0; i < sayiDogru; i++) gorsel += emo + " ";
    sayiGorsel.textContent = gorsel.trim();
    var secenekler = [sayiDogru];
    while (secenekler.length < 3) {
      var r = 1 + Math.floor(Math.random() * 9);
      if (secenekler.indexOf(r) === -1) secenekler.push(r);
    }
    secenekler.sort(function () { return Math.random() - .5; });
    sayiAlan.innerHTML = "";
    secenekler.forEach(function (n) {
      var b = document.createElement("button");
      b.className = "sayi-btn";
      b.textContent = n;
      b.addEventListener("click", function () { sayiSec(b, n); });
      sayiAlan.appendChild(b);
    });
  }
  function sayiSec(btn, n) {
    if (n === sayiDogru) {
      btn.classList.add("tamam");
      sayiSirada++;
      Ses.basari();
      if (sayiSirada >= 5) {
        sayiTebrik.textContent = "🎉 Sayıları çok iyi sayıyorsun! +5 ⭐";
        yildizEkle(5);
        sayiGorsel.textContent = "🏆";
        sayiAlan.innerHTML = "";
      } else {
        sayiTebrik.textContent = "🎉 Doğru! " + sayiSirada + "/5";
        setTimeout(sayiYeniTur, 900);
      }
    } else {
      btn.classList.add("yanlis");
      Ses.hata();
      sayiTebrik.textContent = "🤔 Bir daha sayalım!";
      setTimeout(function () { btn.classList.remove("yanlis"); }, 450);
    }
  }
  $("#sayiYeni").addEventListener("click", function () { sayiSirada = 0; sayiTebrik.textContent = ""; sayiYeniTur(); });

  /* ================= Oyun görünümü ================= */
  var paneller = $$(".oyun-panel");
  function oyunHubGoster() {
    paneller.forEach(function (p) { p.hidden = true; });
    $("#oyunHub").hidden = false;
  }
  function oyunAc(ad) {
    paneller.forEach(function (p) { p.hidden = (p.id !== "oyun-" + ad); });
    $("#oyunHub").hidden = true;
    if (ad === "es") { esSirada = 0; esTebrik.textContent = ""; esYeniTur(); }
    if (ad === "hafiza") hafizaYeni();
    if (ad === "renk") { renkSirada = 0; renkTebrik.textContent = ""; renkYeniTur(); }
    if (ad === "sayi") { sayiSirada = 0; sayiTebrik.textContent = ""; sayiYeniTur(); }
    var p = $("#oyun-" + ad);
    if (p) p.scrollIntoView({ behavior: "smooth" });
  }
  $$("[data-oyun]").forEach(function (b) {
    b.addEventListener("click", function () { oyunAc(b.getAttribute("data-oyun")); });
  });
  $$("[data-oyun-hub]").forEach(function (b) {
    b.addEventListener("click", oyunHubGoster);
  });
  oyunHubGoster();

  /* ================= Nefes egzersizi ================= */
  var balon = $("#balon"), nefesDurum = $("#nefesDurum"), btnNefes = $("#btnNefes");
  var nefesCalisiyor = false;
  btnNefes.addEventListener("click", function () {
    if (nefesCalisiyor) return;
    nefesCalisiyor = true;
    btnNefes.textContent = "⏳ Devam ediyor...";
    if (ayar.ses) Ses.notalar();
    var tur = 0;
    function dongu() {
      if (tur >= 3) {
        nefesDurum.textContent = "Harika! Çok iyi dinlendin. 🌟";
        balon.classList.remove("buyuk");
        nefesCalisiyor = false;
        btnNefes.textContent = "▶️ Tekrar";
        Ses.durdur();
        return;
      }
      nefesDurum.textContent = "Nefes al... 🌬️";
      balon.classList.add("buyuk");
      setTimeout(function () {
        nefesDurum.textContent = "Nefes ver... 💨";
        balon.classList.remove("buyuk");
        setTimeout(function () { tur++; dongu(); }, 4000);
      }, 4000);
    }
    dongu();
  });

  /* ================= Zamanlayıcı ================= */
  var zamanCubuk = $("#zamanCubuk"), zamanYazi = $("#zamanYazi"), zamanKutu = $("#zamanKutu");
  var zamanSaya = null;
  $$("[data-dk]").forEach(function (b) {
    b.addEventListener("click", function () {
      var toplam = parseInt(b.getAttribute("data-dk"), 10) * 60;
      baslatZaman(toplam);
    });
  });
  function baslatZaman(toplamSaniye) {
    durdurZaman();
    zamanKutu.hidden = false;
    var kalan = toplamSaniye;
    zamanCubuk.style.transition = "none";
    zamanCubuk.style.width = "100%";
    guncelle();
    requestAnimationFrame(function () {
      zamanCubuk.style.transition = "width 1s linear";
    });
    zamanSaya = setInterval(guncelle, 1000);
    function guncelle() {
      var dk = Math.floor(kalan / 60), sn = kalan % 60;
      zamanYazi.textContent = "⏳ Kalan süre: " + dk + ":" + (sn < 10 ? "0" : "") + sn;
      zamanCubuk.style.width = (kalan / toplamSaniye * 100) + "%";
      kalan--;
      if (kalan < 0) {
        durdurZaman();
        zamanYazi.textContent = "🎉 Süre bitti! Çok iyi dinlendin!";
        Ses.zafer();
        konfeti(50);
      }
    }
  }
  function durdurZaman() {
    if (zamanSaya) { clearInterval(zamanSaya); zamanSaya = null; }
  }
  $("#btnZamanDurdur").addEventListener("click", function () {
    durdurZaman();
    zamanKutu.hidden = true;
  });

  /* ================= Duygular ================= */
  var duyguBilgi = {
    "😄": { m: "Ne güzel! Bugün çok mutlusun. Mutluluğunu bir oyunda kutla! 🎉", i: "İyi anları paylaşmak güzelliği artırır." },
    "🙂": { m: "Bunu duymak güzel. Bugün seni bekleyen güzel şeyler var. 🌟", i: "İstersen bir oyunla gününü daha da renklendir." },
    "😐": { m: "Bazen böyle hissetmek normaldir. Bir şey yapmak ister misin?", i: "Hafıza oyunu ya da renkler iyi gelebilir." },
    "😢": { m: "Üzülüyorsun. Sarılmak ister misin? Balonla birlikte sakinleşebiliriz. 🤗", i: "İpucu: Sakin Ol sayfasında nefes egzersizi üzüntüyü hafifletir." },
    "😠": { m: "Kızgın hissetmek normal. Beraber derin nefes alalım mı? 🎈", i: "İpucu: Balonu 3 kez şişirmek kızgınlığı azaltır." },
    "😨": { m: "Korku geçicidir. Sen güvendesin. 💙 Beraber nefes alalım.", i: "İpucu: Yağmur sesi sakinleşmene yardım edebilir." },
    "🤗": { m: "Sarılmak güzel hissettirir. Sevdiğin birine sarıl! 🤗", i: "İpucu: Sevmediğin dokunuşları 'hayır' diyerek reddedebilirsin." },
    "😌": { m: "Yorgunsun. Bir dinlenme zamanı olabilir. ⏳", i: "İpucu: Zamanlayıcıyı kur, sessizce dinlen." }
  };
  var duyguBtnleri = $$("#duyguGrid .duygu");
  var duyguMesaj = $("#duyguMesaj");
  duyguBtnleri.forEach(function (b) {
    b.addEventListener("click", function () {
      duyguBtnleri.forEach(function (d) { d.classList.remove("secildi"); });
      b.classList.add("secildi");
      var emo = b.querySelector("span").textContent;
      var bilgi = duyguBilgi[emo];
      duyguMesaj.innerHTML = "<strong>" + emo + " " + b.textContent.replace(emo, "").trim() + "</strong><br>" +
        bilgi.m + '<span class="ipucu">' + bilgi.i + "</span>";
      duyguMesaj.classList.add("goster");
      soyle(bilgi.m);
    });
  });

  /* ================= Rutin ================= */
  var adimlar = $$("#rutinListe .adim");
  var rutinOvgu = false;
  function rutinGuncelle() {
    var biten = adimlar.filter(function (a) { return a.classList.contains("biten"); }).length;
    $("#rutinCubuk").style.width = (biten / adimlar.length * 100) + "%";
    var t = $("#rutinTebrik");
    if (biten === adimlar.length) {
      t.textContent = "🏆 Gününü tamamladın, harikasın! +3 ⭐";
      if (!rutinOvgu) { rutinOvgu = true; yildizEkle(3); }
    } else if (biten > 0) {
      rutinOvgu = false;
      t.textContent = "💪 " + biten + ". adım tamamlandı. Devam et!";
    } else {
      rutinOvgu = false;
      t.textContent = "";
    }
  }
  adimlar.forEach(function (a) {
    a.addEventListener("click", function () {
      a.classList.toggle("biten");
      if (a.classList.contains("biten")) Ses.ton(660, .15, "sine", .1);
      rutinGuncelle();
    });
  });

  /* ================= Övgü kartı ================= */
  var ovuListe = [
    "Sen çok değerlisin! 💖",
    "Bugün de harika işler yaptın! 🌟",
    "Seninle gurur duyuyoruz! 👏",
    "Gülümsemen her şeyi güzelleştirir! 😊",
    "Sen bir yıldızsın! ⭐",
    "Denemek için harikasın! 🚀"
  ];
  $("#kartOvgu").addEventListener("click", function () {
    yildizEkle(1);
    var kart = $("#kartOvgu");
    var eski = kart.innerHTML;
    kart.innerHTML = '<span class="emoji">🌟</span>' + ovuListe[Math.floor(Math.random() * ovuListe.length)];
    setTimeout(function () { kart.innerHTML = eski; }, 2500);
  });

  /* ================= Başlat ================= */
  ayarlariUygula();
})();
