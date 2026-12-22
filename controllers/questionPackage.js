const sequelize = require('../config/database');
const QuestionPackage = require('../models/QuestionPackage');
const Question = require('../models/Questions');
const QuestionOption = require('../models/QuestionOption');
const Profession = require('../models/Profession');
const Category = require('../models/Category');
const { benzersizslugolstur } = require('../utils/slugOlustur');

exports.paketleriListele = async (req, res) => {
    try {
        const paketler = await QuestionPackage.findAll({
            include: [
                {
                    model: Profession,
                    include: [{ model: Category }]
                },
                {
                    model: Question,
                    attributes: ['id', 'tip']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.render('admin/soruPaketleri', { paketler: paketler });
    } catch (error) {
        console.log('Soru paketleri listelenirken hata oluştu:', error);
        res.status(500).send('Soru paketleri listelenirken bir hata oluştu.');
    }
};

exports.paketYukleSayfasi = async (req, res) => {
    try {
        const kategoriler = await Category.findAll({ order: [['ad', 'ASC']] });
        const kadrolar = await Profession.findAll({ order: [['ad', 'ASC']] });

        res.render('admin/soruPaketiYukle', {
            kategoriler: kategoriler,
            kadrolar: kadrolar
        });
    } catch (error) {
        console.log('Paket yükleme sayfası açılırken hata oluştu:', error);
        res.status(500).send('Paket yükleme sayfası yüklenirken bir hata oluştu.');
    }
};

exports.paketYukle = async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { baslik, aciklama, ProfessionId } = req.body;

        if (!baslik || !ProfessionId) {
            await t.rollback();
            return res.status(400).send('Paket başlığı ve kadro seçimi zorunludur.');
        }

        if (!req.file) {
            await t.rollback();
            return res.status(400).send('Lütfen bir .json dosyası seçin.');
        }

        let veri;
        try {
            const dosyaMetni = req.file.buffer.toString('utf8');
            veri = JSON.parse(dosyaMetni);
        } catch (jsonHata) {
            await t.rollback();
            return res.status(400).send('Yüklenen dosya geçerli bir JSON formatında değil.');
        }

        const soruBankasi = Array.isArray(veri.soruBankasi) ? veri.soruBankasi : [];
        const testSorulari = Array.isArray(veri.test) ? veri.test : [];
        const dogruYanlisSorulari = Array.isArray(veri.dogruYanlis) ? veri.dogruYanlis : [];

        if (soruBankasi.length === 0 && testSorulari.length === 0 && dogruYanlisSorulari.length === 0) {
            await t.rollback();
            return res.status(400).send('JSON içinde soruBankasi, test veya dogruYanlis verisi bulunamadı.');
        }

        const slug = await benzersizslugolstur(QuestionPackage, baslik.trim());
        const yeniPaket = await QuestionPackage.create({
            baslik: baslik.trim(),
            slug: slug,
            aciklama: aciklama ? aciklama.trim() : null,
            ornekMi: req.body.ornekMi ? true : false,
            ProfessionId: ProfessionId
        }, { transaction: t });

        for (let i = 0; i < soruBankasi.length; i++) {
            const item = soruBankasi[i];
            if (!item.soru || !item.cevap) {
                throw new Error(`soruBankasi ${i + 1}. soruda 'soru' veya 'cevap' alanı eksik.`);
            }

            await Question.create({
                soru_no: item.no || (i + 1),
                metin: item.soru,
                tip: 'cevapli',
                dogruCevap: item.cevap,
                aciklama: item.aciklama || null,
                dayanak: item.dayanak || null,
                ProfessionId: ProfessionId,
                QuestionPackageId: yeniPaket.id
            }, { transaction: t });
        }

        for (let i = 0; i < testSorulari.length; i++) {
            const item = testSorulari[i];
            if (!item.soru || !Array.isArray(item.secenekler) || item.secenekler.length === 0) {
                throw new Error(`test ${i + 1}. soruda 'soru' veya 'secenekler' alanı eksik.`);
            }

            const dogruSecenek = item.secenekler.find((s) => s.dogru === true);
            if (!dogruSecenek) {
                throw new Error(`test ${i + 1}. soruda doğru şık (dogru: true) işaretlenmemiş.`);
            }

            const yeniSoru = await Question.create({
                soru_no: item.no || (i + 1),
                metin: item.soru,
                tip: 'coktan_secmeli',
                dogruCevap: dogruSecenek.harf,
                aciklama: item.aciklama || null,
                dayanak: item.dayanak || null,
                ProfessionId: ProfessionId,
                QuestionPackageId: yeniPaket.id
            }, { transaction: t });

            const siklar = item.secenekler.map((s) => ({
                harf: s.harf,
                metin: s.metin,
                QuestionId: yeniSoru.id
            }));
            await QuestionOption.bulkCreate(siklar, { transaction: t });
        }

        for (let i = 0; i < dogruYanlisSorulari.length; i++) {
            const item = dogruYanlisSorulari[i];
            if (!item.ifade || typeof item.dogruMu !== 'boolean') {
                throw new Error(`dogruYanlis ${i + 1}. soruda 'ifade' veya 'dogruMu' alanı hatalı.`);
            }

            await Question.create({
                soru_no: item.no || (i + 1),
                metin: item.ifade,
                tip: 'dogru_yanlis',
                dogruCevap: item.dogruMu ? 'Doğru' : 'Yanlış',
                aciklama: item.aciklama || null,
                dayanak: item.dayanak || null,
                ProfessionId: ProfessionId,
                QuestionPackageId: yeniPaket.id
            }, { transaction: t });
        }

        await t.commit();
        res.redirect('/admin/soruPaketleri');

    } catch (error) {
        await t.rollback();
        console.log('Soru paketi yüklenirken hata oluştu:', error);
        res.status(400).send('Paket yüklenemedi: ' + error.message);
    }
};

exports.paketDetay = async (req, res) => {
    try {
        const paket = await QuestionPackage.findByPk(req.params.id, {
            include: [
                {
                    model: Profession,
                    include: [{ model: Category }]
                },
                {
                    model: Question,
                    include: [{ model: QuestionOption }]
                }
            ],
            order: [[Question, 'soru_no', 'ASC']]
        });

        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        res.render('admin/soruPaketiDetay', { paket: paket });
    } catch (error) {
        console.log('Paket detayı yüklenirken hata oluştu:', error);
        res.status(500).send('Paket detayı yüklenirken bir hata oluştu.');
    }
};

exports.paketSil = async (req, res) => {
    try {
        const paket = await QuestionPackage.findByPk(req.params.id);
        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        await paket.destroy();
        res.redirect('/admin/soruPaketleri');
    } catch (error) {
        console.log('Soru paketi silinirken hata oluştu:', error);
        res.status(500).send('Soru paketi silinirken bir hata oluştu.');
    }
};

exports.ornekDurumDegistir = async (req, res) => {
    try {
        const paket = await QuestionPackage.findByPk(req.params.id);
        if (!paket) {
            return res.status(404).send('Soru paketi bulunamadı.');
        }

        paket.ornekMi = !paket.ornekMi;
        await paket.save();
        res.redirect('/admin/soruPaketleri');
    } catch (error) {
        console.log('Deneme durumu güncellenirken hata oluştu:', error);
        res.status(500).send('Deneme durumu güncellenirken bir hata oluştu.');
    }
};
