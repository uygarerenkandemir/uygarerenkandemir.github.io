// Basit kapı: 4 haneli şifre doğruysa uygulamayı yükler. Gerçek güvenlik değildir; dosyalar herkese açık sunucuda durur.
const TUZ = '2e9ec69dc83fba34918ab8bcef305a01'
const OZET = 'eabdbc6910b0bfdc62a615374b419b98caf016d621a39ca17d9c9867d5552094'
// Şifre değişince yenilenir; Tarım ve Güneş aynı kaydı kullanır, biri açılınca öbürü 12 saat sormaz
const SIFRE_NO = '3c3875e6354cece8'
const ANAHTAR = 'kentgis-kilit'
const uygulama = new URL(document.querySelector('script[data-uygulama]').dataset.uygulama, document.baseURI).href

const ozetle = async (sifre) => {
  const kod = new TextEncoder()
  const k = await crypto.subtle.importKey('raw', kod.encode(sifre), 'PBKDF2', false, ['deriveBits'])
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: kod.encode(TUZ), iterations: 300000 }, k, 256)
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
}
const hatirla = (yaz) => {
  try {
    if (yaz) localStorage.setItem(ANAHTAR, JSON.stringify({ sifre: SIFRE_NO, bitis: Date.now() + 12 * 3600e3 }))
    const k = JSON.parse(localStorage.getItem(ANAHTAR) ?? 'null')
    return k?.sifre === SIFRE_NO && k.bitis > Date.now()
  } catch {
    return false
  }
}

const ac = async () => {
  const baslik = document.querySelector('title')
  baslik.textContent = baslik.dataset.baslik
  await import(uygulama)
}

function sor() {
  const kap = document.createElement('main')
  kap.className = 'kilit'
  kap.innerHTML = `<form novalidate>
    <h1>Bu sayfa şifreli</h1>
    <p><label for="kilit-sifre">4 haneli şifreyi yaz.</label></p>
    <input id="kilit-sifre" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-describedby="kilit-mesaj" />
    <button>Aç</button>
    <p class="kilit-mesaj" id="kilit-mesaj" role="status"></p>
    <a href="../">Ana sayfaya dön</a>
  </form>`
  document.body.append(kap)
  const girdi = kap.querySelector('input')
  const mesaj = kap.querySelector('.kilit-mesaj')
  let mesgul = false
  const dene = async () => {
    if (mesgul) return
    if (!/^\d{4}$/.test(girdi.value)) {
      mesaj.textContent = 'Şifre 4 rakam olmalı.'
      return
    }
    mesgul = true
    mesaj.textContent = 'Bakılıyor…'
    try {
      if ((await ozetle(girdi.value)) === OZET) {
        hatirla(true)
        await ac()
        kap.remove()
        return
      }
      await new Promise((r) => setTimeout(r, 800))
      mesaj.textContent = 'Şifre yanlış. Yeniden dene.'
      girdi.value = ''
      girdi.focus()
    } catch {
      mesaj.textContent = 'Sayfa açılamadı. Bağlantını kontrol edip yenile.'
    }
    mesgul = false
  }
  kap.querySelector('form').addEventListener('submit', (o) => {
    o.preventDefault()
    void dene()
  })
  girdi.addEventListener('input', () => {
    if (girdi.value.length === 4) void dene()
  })
  girdi.focus()
}

if (hatirla(false)) await ac()
else sor()
