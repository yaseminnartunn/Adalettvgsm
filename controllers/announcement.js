const { Utils } = require('sequelize');
const Announcement = require('../models/Announcement');
const slugify = require('slugify');
const { benzersizslugolstur } = require('../utils/slugOlustur');

exports.duyurulariListele = async (req, res) => {
    try {
        const duyurular = await Announcement.findAll({
            order: [['tarih', 'DESC']]
        });
        res.render('admin/duyurular', { duyurular: duyurular });

    } catch (error) {
        console.log('Duyurular listelenirken hata oluştu:', error);
        res.status(500).send('Duyurular listelenirken bir hata oluştu.');
    }
};
exports.duyuruEkleSayfasi = (req, res) => {
    res.render('admin/duyuruEkle');
}

exports.duyuruEkle = async (req, res) => {
    try {
        const { baslik, icerik } = req.body;
        const slug = await benzersizslugolstur(Announcement, baslik);
        await Announcement.create({
            baslik: baslik,
            icerik: icerik,
            slug: slug
        });
        res.redirect('/admin/duyurular');
    } catch (error) {
        console.log('Duyuru eklenirken hata oluştu:', error);
        res.status(500).send('Duyuru eklenirken bir hata oluştu.');
    }
};


exports.duyuruDuzenle = async (req, res) => {
    try {
        const { baslik, icerik } = req.body;
        const duyuru = await Announcement.findByPk(req.params.id);
        if (!duyuru) {
            return res.status(404).send('Duyuru bulunamadı.');
        }

        const slug = await benzersizslugolstur(Announcement, baslik, duyuru.id);
        await duyuru.update({
            baslik: baslik,
            icerik: icerik,
            slug: slug
        });
        res.redirect('/admin/duyurular');
    } catch (error) {
        console.log('Duyuru güncellenirken hata oluştu:', error);
        res.status(500).send('Duyuru düzenlenirken bir hata oluştu.');
    }
};

exports.duyuruSil = async (req, res) => {
    try {
        const duyuru = await Announcement.findByPk(req.params.id);
        if (!duyuru) {
            return res.status(404).send('Duyuru bulunamadı.');
        }
        await duyuru.destroy();
        res.redirect('/admin/duyurular');
    } catch (error) {
        console.log('Duyuru silinirken hata oluştu:', error);
        res.status(500).send('Duyuru silinirken bir hata oluştu.');
    }
};


exports.duyuruDetay = async (req, res) => {
    try {
        const duyuru = await Announcement.findOne({
            where: { slug: req.params.slug }
        });
        if (!duyuru) {
            return res.status(404).send('Duyuru bulunamadı.');
        }
        res.render('user/duyuruDetay', { duyuru: duyuru });
    } catch (error) {
        console.log('Duyuru detayları getirilirken hata oluştu:', error);
        res.status(500).send('Duyuru detayları getirilirken bir hata oluştu.');
    }
};

exports.duyuruDuzenleSayfasi = async (req, res) => {
    try {
        const duyuru = await Announcement.findByPk(req.params.id);
        if (!duyuru) {
            return res.status(404).send('Duyuru bulunamadı.');
        }
        res.render('admin/duyuruDuzenle', { duyuru: duyuru });
    } catch (error) {
        console.log('Duyuru düzenleme sayfası açılırken hata oluştu:', error);
        res.status(500).send('Duyuru düzenleme sayfası açılırken bir hata oluştu.');
    }
};