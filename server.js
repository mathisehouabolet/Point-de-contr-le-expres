// server.js
// ─────────────────────────────────────────────────────────────────
// Serveur Express avec middleware horaire et 3 routes de pages.

const express = require('express')
const path = require('path')

const app = express()
const PORT = 3000

// ── Moteur de templates EJS ───────────────────────────────────────
// EJS permet d'insérer du JavaScript dans des fichiers HTML
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

// ── Fichiers statiques (CSS, images) ─────────────────────────────
app.use(express.static(path.join(__dirname, 'public')))

// ── Middleware personnalisé : vérification des heures de travail ──
// S'exécute avant chaque requête
function checkHeuresTravail(req, res, next) {
  const maintenant = new Date()

  // 0 = dimanche, 1 = lundi, ..., 5 = vendredi, 6 = samedi
  const jour = maintenant.getDay()
  const heure = maintenant.getHours()

  const estJourOuvrable = jour >= 1 && jour <= 5      // lundi à vendredi
  const estHeureOuvrable = heure >= 9 && heure < 17   // 9h à 17h

  if (estJourOuvrable && estHeureOuvrable) {
    // ✅ On est dans les heures de travail → on continue
    next()
  } else {
    // ❌ Hors heures de travail → message d'erreur
    res.status(403).send(`
      <html>
        <head>
          <style>
            body { font-family: sans-serif; display: flex; align-items: center;
                   justify-content: center; min-height: 100vh; margin: 0;
                   background: #f0f2f5; }
            .box { background: white; padding: 40px; border-radius: 16px;
                   text-align: center; box-shadow: 0 2px 12px rgba(0,0,0,0.1); }
            h1 { color: #e53e3e; }
            p  { color: #666; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="box">
            <h1>⛔ Site indisponible</h1>
            <p>Notre site est accessible du <b>lundi au vendredi</b></p>
            <p>de <b>9h00 à 17h00</b> uniquement.</p>
            <p style="margin-top:20px; color:#999;">
              Nous sommes actuellement : ${maintenant.toLocaleString('fr-FR')}
            </p>
          </div>
        </body>
      </html>
    `)
  }
}

// ── Application du middleware à toutes les routes ─────────────────
app.use(checkHeuresTravail)

// ── ROUTE 1 : Page d'accueil ──────────────────────────────────────
app.get('/', (req, res) => {
  res.render('index')
})

// ── ROUTE 2 : Nos services ────────────────────────────────────────
app.get('/services', (req, res) => {
  res.render('services')
})

// ── ROUTE 3 : Contactez-nous ──────────────────────────────────────
app.get('/contact', (req, res) => {
  res.render('contact')
})

// ── Démarrage du serveur ──────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`)
})