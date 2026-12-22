const StudySet = require('../models/StudySet');
const Profession = require('../models/Profession');
const Category = require('../models/Category');
const { benzersizslugolstur } = require('../utils/slugOlustur');

exports.konuAnlatimlariListele = async (req, res) => {
    try {
        const konuAnlatimlari = await StudySet.findAll({
            include: [{
                model: Profession
            }],
            order: [['createdAt', 'DESC']]

        });
        res.render('admin/konuAnlatimlari', { konuAnlatimlari: konuAnlatimlari });
    } catch (error) {
        console.log('Konu anlatımları listelenirken hata oluştu:', error);
        res.status(500).send('Konu anlatımları listelenirken bir hata oluştu.');
    }
};


exports.konuAnlatimiEkleSayfasi = async (req, res) => {
    const kategoriler = await Category.findAll({
        order: [['ad', 'ASC']]
    });
    const kadrolar = await Profession.findAll({
        order: [['ad', 'ASC']]
    });

    res.render('admin/konuAnlatimEkle', {
        kategoriler: kategoriler,
        kadrolar: kadrolar
    });
};

exports.konuAnlatimiEkle = async (req, res) => {
    try {
        const { baslik, aciklama, icerik, ProfessionId } = req.body;
        const slug = await benzersizslugolstur(StudySet, baslik);
        await StudySet.create({
            baslik: baslik,
            slug: slug,
            aciklama: aciklama,
            icerik: icerik,
            ProfessionId: ProfessionId
        });
        res.redirect('/admin/studySets');
    } catch (error) {
        console.log('Konu anlatımı eklenirken hata oluştu:', error);
        res.status(500).send('Konu anlatımı eklenirken bir hata oluştu.');
    }
};
exports.konuAnlatimiDuzenleSayfasi = async (req, res) => {
    try {
        const konu = await StudySet.findByPk(req.params.id);
        const kadrolar = await Profession.findAll({
            order: [['ad', 'ASC']]
        });
        if (!konu) {
            return res.status(404).send('Konu anlatımı bulunamadı.');
        }
        res.render('admin/konuAnlatimDuzenle', {
            konu: konu,
            kadrolar: kadrolar
        });
    } catch (error) {
        console.log('Konu anlatımı düzenleme sayfası yüklenirken hata oluştu:', error);
        res.status(500).send('Konu anlatımı düzenleme sayfası yüklenirken bir hata oluştu.');
    }
};

exports.konuAnlatimiDuzenle = async (req, res) => {
    try {
        const konu = await StudySet.findByPk(req.params.id);
        if (!konu) {
            return res.status(404).send('Konu anlatımı bulunamadı.');
        }
        const { baslik, aciklama, icerik, ProfessionId } = req.body;
        const slug = await benzersizslugolstur(StudySet, baslik, konu.id);
        await konu.update({
            baslik: baslik,
            slug: slug,
            aciklama: aciklama,
            icerik: icerik,
            ProfessionId: ProfessionId
        });
        res.redirect('/admin/studySets');
    } catch (error) {
        console.log('Konu anlatımı düzenlenirken hata oluştu:', error);
        res.status(500).send('Konu anlatımı düzenlenirken bir hata oluştu.');
    }
};
exports.konuAnlatimiSil = async (req, res) => {
    try {
        const konu = await StudySet.findByPk(req.params.id);
        if (!konu) {
            return res.status(404).send('Konu anlatımı bulunamadı.');
        }
        await konu.destroy();
        res.redirect('/admin/studySets');
    } catch (error) {
        console.log('Konu anlatımı silinirken hata oluştu:', error);
        res.status(500).send('Konu anlatımı silinirken bir hata oluştu.');
    }
};