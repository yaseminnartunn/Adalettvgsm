const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');
const icerikController = require('../controllers/icerik');
const announcementController = require('../controllers/announcement');

router.get('/', homeController.homePage);
router.get('/sitemap.xml', homeController.sitemap);
router.get('/site-haritasi', homeController.siteHaritasiSayfasi);
router.get('/duyuru/:slug', announcementController.duyuruDetay);

router.get('/kadro/:slug', icerikController.kadroDetay);
router.get('/konu/:slug', icerikController.konuOku);
router.get('/paket/:slug/cevapli', icerikController.cevapliSorular);
router.get('/paket/:slug/test', icerikController.testSayfasi);
router.post('/paket/:slug/test', icerikController.testKontrol);
router.get('/paket/:slug/dogru-yanlis', icerikController.dogruYanlisSayfasi);
router.post('/paket/:slug/dogru-yanlis', icerikController.dogruYanlisKontrol);

module.exports = router;
