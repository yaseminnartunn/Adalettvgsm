
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user');
const Visit = require('../models/Visit');
const { girisKontrol, adminKontrol, userKontrol } = require('../middleware/auth');
const OnlineUser = require('../models/OnlineUser');
const gallery = require('../controllers/gallery');
const upload = require('../middleware/upload');
const announcement = require('../controllers/announcement');
const { Op } = require('sequelize');
const User = require('../models/user');
const studySet = require('../controllers/studySet');
const questionPackage = require('../controllers/questionPackage');


router.get('/kayit', (req, res) => {
    res.render('auth/kayit');
});

router.get('/giris', (req, res) => {
    res.render('auth/giris');
});

router.post('/kayit', userController.kayit);
router.post('/giris', userController.giris);
router.post('/cikis', userController.cikis);

router.get('/admin', girisKontrol, adminKontrol, async (req, res) => {
    try {
        const toplamZiyaret = await Visit.count();

        const bugun = new Date().toLocaleDateString('en-CA');

        const bugunZiyaret = await Visit.count({
            where: {
                visitDate: bugun
            }
        });

        const gunlukTekilZiyaretci = await Visit.count({
            where: {
                visitDate: bugun
            },
            distinct: true,
            col: 'sessionId'
        });

        res.render('admin/panel', {
            kullanici: req.session.kullanici,
            toplamZiyaret: toplamZiyaret,
            bugunZiyaret: bugunZiyaret,
            gunlukTekilZiyaretci: gunlukTekilZiyaretci
        });

    } catch (error) {
        console.log('Admin paneli hatası:', error);
        res.status(500).send('Admin paneli açılırken bir hata oluştu.');
    }
});



router.get('/admin/online', girisKontrol, adminKontrol, async (req, res) => {
    try {
        const besDakikaOnce = new Date(Date.now() - 5 * 60 * 1000);
        const kayitlar = await OnlineUser.findAll({
            where: {
                lastActiveAt: {
                    [Op.gte]: besDakikaOnce
                },
                userId: {
                    [Op.ne]: req.session.kullanici.id
                }
            },
            include: [{
                model: User,
                attributes: ['id', 'ad', 'soyad']
            }],
            order: [['lastActiveAt', 'DESC']]
        });

        const gorulenKullanicilar = new Set();
        const onlineKullanicilar = [];
        for (const kayit of kayitlar) {
            if (!kayit.User || gorulenKullanicilar.has(kayit.userId)) continue;
            gorulenKullanicilar.add(kayit.userId);
            onlineKullanicilar.push(kayit);
        }

        res.render('admin/online', { onlineKullanicilar: onlineKullanicilar });
    } catch (error) {
        console.log('Çevrimiçi kullanıcılar listelenirken hata oluştu:', error);
        res.status(500).send('Çevrimiçi kullanıcılar yüklenirken bir hata oluştu.');
    }
});

router.get('/admin/duyurular', girisKontrol, adminKontrol, announcement.duyurulariListele);
router.get('/admin/duyuruEkle', girisKontrol, adminKontrol, announcement.duyuruEkleSayfasi);
router.post('/admin/duyuruEkle', girisKontrol, adminKontrol, announcement.duyuruEkle);
router.get('/admin/duyuruDuzenle/:id', girisKontrol, adminKontrol, announcement.duyuruDuzenleSayfasi);
router.post('/admin/duyuruDuzenle/:id', girisKontrol, adminKontrol, announcement.duyuruDuzenle);
router.post('/admin/duyuruSil/:id', girisKontrol, adminKontrol, announcement.duyuruSil);


router.get('/admin/galeri', girisKontrol, adminKontrol, gallery.resimleriListele);
router.get('/admin/resimEkle', girisKontrol, adminKontrol, gallery.resimEkleSayfasi);
router.post('/admin/resimEkle', girisKontrol, adminKontrol, gallery.resimEkle);
router.post('/admin/resimSil/:id', girisKontrol, adminKontrol, gallery.resimSil);

router.get('/admin/studySets', girisKontrol, adminKontrol, studySet.konuAnlatimlariListele);
router.get('/admin/konuAnlatimiEkle', girisKontrol, adminKontrol, studySet.konuAnlatimiEkleSayfasi);
router.post('/admin/konuAnlatimiEkle', girisKontrol, adminKontrol, studySet.konuAnlatimiEkle);

router.get('/admin/konuAnlatimiDuzenle/:id', girisKontrol, adminKontrol, studySet.konuAnlatimiDuzenleSayfasi);
router.post('/admin/konuAnlatimiDuzenle/:id', girisKontrol, adminKontrol, studySet.konuAnlatimiDuzenle);
router.post('/admin/konuAnlatimiSil/:id', girisKontrol, adminKontrol, studySet.konuAnlatimiSil);

router.get('/admin/soruPaketleri', girisKontrol, adminKontrol, questionPackage.paketleriListele);
router.get('/admin/soruPaketiYukle', girisKontrol, adminKontrol, questionPackage.paketYukleSayfasi);
router.post('/admin/soruPaketiYukle', girisKontrol, adminKontrol, questionPackage.paketYukle);
router.get('/admin/soruPaketleri/:id', girisKontrol, adminKontrol, questionPackage.paketDetay);
router.post('/admin/soruPaketleriSil/:id', girisKontrol, adminKontrol, questionPackage.paketSil);
router.post('/admin/soruPaketleriOrnek/:id', girisKontrol, adminKontrol, questionPackage.ornekDurumDegistir);


router.get('/admin/kullanicilar', girisKontrol, adminKontrol, userController.kullanicilariListele);

router.get('/admin/ziyaretler', girisKontrol, adminKontrol, async (req, res) => {
    try {
        const ziyaretler = await Visit.findAll({
            order: [['createdAt', 'DESC']]
        });

        const toplamZiyaret = await Visit.count();

        res.render('admin/ziyaretler', {
            ziyaretler: ziyaretler,
            toplamZiyaret: toplamZiyaret
        });

    } catch (error) {
        console.log('Ziyaret listesi hatası:', error);
        res.status(500).send('Ziyaret kayıtları yüklenirken bir hata oluştu.');
    }
});

module.exports = router;
