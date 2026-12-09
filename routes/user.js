
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user');
const Visit = require('../models/Visit');
const { girisKontrol, adminKontrol, userKontrol } = require('../middleware/auth');
const OnlineUser = require('../models/OnlineUser');
const { Op } = require('sequelize');
const User = require('../models/user');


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



router.get('/admin/online', girisKontrol, adminKontrol, async (req, res)  => {
    const besDakikaOnce = new Date(Date.now() - 5 * 60 * 1000); 
    const onlineKullanicilar = await OnlineUser.findAll({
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
        }]
    });
    res.render('admin/online', { onlineKullanicilar: onlineKullanicilar });
});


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
