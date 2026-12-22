const Category = require('../models/Category');
const Profession = require('../models/Profession');
const StudySet = require('../models/StudySet');
const QuestionPackage = require('../models/QuestionPackage');
const Question = require('../models/Questions');
const QuestionOption = require('../models/QuestionOption');
exports.kadroDetay = async (req, res) => {
    try {
        if (!req.session.kullanici) {
            return res.redirect('/giris');
        }

        const kadro = await Profession.findOne({
            where: { slug: req.params.slug },
            include: [{ model: Category }]
        });

        if (!kadro) {
            return res.status(404).send('Kadro bulunamadı.');
        }

        const konular = await StudySet.findAll({
            where: { ProfessionId: kadro.id },
            order: [['createdAt', 'DESC']]
        });

        const paketler = await QuestionPackage.findAll({
            where: { ProfessionId: kadro.id },
            include: [{
                model: Question,
                attributes: ['id', 'tip']
            }],
            order: [['createdAt', 'DESC']]
        });

        res.render('user/kadroDetay', {
            kadro: kadro,
            konular: konular,
            paketler: paketler
        });
    } catch (error) {
        console.log('Kadro detayı yüklenirken hata oluştu:', error);
        res.status(500).send('Kadro sayfası yüklenirken bir hata oluştu.');
    }
};

exports.konuOku = async (req, res) => {
    try {
        if (!req.session.kullanici) {
            return res.redirect('/giris');
        }

        const konu = await StudySet.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: Profession,
                include: [{ model: Category }]
            }]
        });

        if (!konu) {
            return res.status(404).send('Konu anlatımı bulunamadı.');
        }

        res.render('user/konuOku', { konu: konu });
    } catch (error) {
        console.log('Konu anlatımı açılırken hata oluştu:', error);
        res.status(500).send('Konu anlatımı açılırken bir hata oluştu.');
    }
};
exports.cevapliSorular = async (req, res) => {
    try {
        const paket = await QuestionPackage.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: Profession,
                include: [{ model: Category }]
            }]
        });

        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        if (!req.session.kullanici && !paket.ornekMi) {
            return res.redirect('/giris');
        }

        const sorular = await Question.findAll({
            where: {
                QuestionPackageId: paket.id,
                tip: 'cevapli'
            },
            order: [['soru_no', 'ASC']]
        });

        res.render('user/cevapliSorular', {
            paket: paket,
            sorular: sorular
        });
    } catch (error) {
        console.log('Cevaplı sorular yüklenirken hata oluştu:', error);
        res.status(500).send('Cevaplı sorular yüklenirken bir hata oluştu.');
    }
};

exports.testSayfasi = async (req, res) => {
    try {
        const paket = await QuestionPackage.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: Profession,
                include: [{ model: Category }]
            }]
        });

        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        if (!req.session.kullanici && !paket.ornekMi) {
            return res.redirect('/giris');
        }

        const sorular = await Question.findAll({
            where: {
                QuestionPackageId: paket.id,
                tip: 'coktan_secmeli'
            },
            include: [{ model: QuestionOption }],
            order: [
                ['soru_no', 'ASC'],
                [QuestionOption, 'harf', 'ASC']
            ]
        });

        res.render('user/testCoz', {
            paket: paket,
            sorular: sorular,
            sonuc: null
        });
    } catch (error) {
        console.log('Test sayfası yüklenirken hata oluştu:', error);
        res.status(500).send('Test sayfası yüklenirken bir hata oluştu.');
    }
};

exports.testKontrol = async (req, res) => {
    try {
        const paket = await QuestionPackage.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: Profession,
                include: [{ model: Category }]
            }]
        });

        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        if (!req.session.kullanici && !paket.ornekMi) {
            return res.redirect('/giris');
        }

        const sorular = await Question.findAll({
            where: {
                QuestionPackageId: paket.id,
                tip: 'coktan_secmeli'
            },
            include: [{ model: QuestionOption }],
            order: [
                ['soru_no', 'ASC'],
                [QuestionOption, 'harf', 'ASC']
            ]
        });

        const kullaniciCevaplari = req.body.cevaplar || {};
        let dogruSayisi = 0;
        let yanlisSayisi = 0;
        let bosSayisi = 0;

        const detaylar = {};

        sorular.forEach((soru) => {
            const secilen = kullaniciCevaplari[soru.id] || null;
            if (!secilen) {
                bosSayisi++;
            } else if (secilen === soru.dogruCevap) {
                dogruSayisi++;
            } else {
                yanlisSayisi++;
            }

            detaylar[soru.id] = {
                secilen: secilen,
                dogruMu: secilen === soru.dogruCevap
            };
        });

        res.render('user/testCoz', {
            paket: paket,
            sorular: sorular,
            sonuc: {
                toplam: sorular.length,
                dogruSayisi: dogruSayisi,
                yanlisSayisi: yanlisSayisi,
                bosSayisi: bosSayisi,
                detaylar: detaylar
            }
        });
    } catch (error) {
        console.log('Test kontrol edilirken hata oluştu:', error);
        res.status(500).send('Test kontrol edilirken bir hata oluştu.');
    }
};

exports.dogruYanlisSayfasi = async (req, res) => {
    try {
        const paket = await QuestionPackage.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: Profession,
                include: [{ model: Category }]
            }]
        });

        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        if (!req.session.kullanici && !paket.ornekMi) {
            return res.redirect('/giris');
        }

        const sorular = await Question.findAll({
            where: {
                QuestionPackageId: paket.id,
                tip: 'dogru_yanlis'
            },
            order: [['soru_no', 'ASC']]
        });

        res.render('user/dogruYanlis', {
            paket: paket,
            sorular: sorular,
            sonuc: null
        });
    } catch (error) {
        console.log('Doğru-Yanlış sayfası yüklenirken hata oluştu:', error);
        res.status(500).send('Doğru-Yanlış sayfası yüklenirken bir hata oluştu.');
    }
};

exports.dogruYanlisKontrol = async (req, res) => {
    try {
        const paket = await QuestionPackage.findOne({
            where: { slug: req.params.slug },
            include: [{
                model: Profession,
                include: [{ model: Category }]
            }]
        });

        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        if (!req.session.kullanici && !paket.ornekMi) {
            return res.redirect('/giris');
        }

        const sorular = await Question.findAll({
            where: {
                QuestionPackageId: paket.id,
                tip: 'dogru_yanlis'
            },
            order: [['soru_no', 'ASC']]
        });

        const kullaniciCevaplari = req.body.cevaplar || {};
        let dogruSayisi = 0;
        let yanlisSayisi = 0;
        let bosSayisi = 0;

        const detaylar = {};

        sorular.forEach((soru) => {
            const secilen = kullaniciCevaplari[soru.id] || null;
            if (!secilen) {
                bosSayisi++;
            } else if (secilen === soru.dogruCevap) {
                dogruSayisi++;
            } else {
                yanlisSayisi++;
            }

            detaylar[soru.id] = {
                secilen: secilen,
                dogruMu: secilen === soru.dogruCevap
            };
        });

        res.render('user/dogruYanlis', {
            paket: paket,
            sorular: sorular,
            sonuc: {
                toplam: sorular.length,
                dogruSayisi: dogruSayisi,
                yanlisSayisi: yanlisSayisi,
                bosSayisi: bosSayisi,
                detaylar: detaylar
            }
        });
    } catch (error) {
        console.log('Doğru-Yanlış kontrol edilirken hata oluştu:', error);
        res.status(500).send('Doğru-Yanlış kontrol edilirken bir hata oluştu.');
    }
};

