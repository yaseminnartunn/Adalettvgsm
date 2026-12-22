
const Gallery = require('../models/Gallery');
const fs = require('fs');
const path = require('path');

exports.resimleriListele = async (req, res) => {
    try {
        const resimler = await Gallery.findAll({
            order: [['createdAt', 'DESC']]
        });

        res.render('admin/galeri', {
            resimler: resimler
        });
    } catch (error) {
        console.log('Galeri yüklenirken hata oluştu:', error);
        res.status(500).send('Galeri yüklenirken bir hata oluştu.');
    }
};

exports.resimEkleSayfasi = (req, res) => {
    res.render('admin/resimekle');
};

exports.resimEkle = async (req, res) => {
    try {
        const { baslik } = req.body;

        if (!req.file) {
            return res.status(400).send('Lütfen bir resim seçin.');
        }

        await Gallery.create({
            baslik: baslik,
            resimYolu: '/uploads/' + req.file.filename
        });

        res.redirect('/admin/galeri');
    } catch (error) {
        console.log('Resim eklenirken hata oluştu:', error);
        res.status(500).send('Resim eklenirken bir hata oluştu.');
    }
};

exports.resimSil = async (req, res) => {
    try {
        const resim = await Gallery.findByPk(req.params.id);

        if (!resim) {
            return res.status(404).send('Resim bulunamadı.');
        }

        const dosyaYolu = path.join(
            __dirname,
            '..',
            'public',
            'uploads',
            path.basename(resim.resimYolu)
        );

        await fs.promises.unlink(dosyaYolu);
        await resim.destroy();

        res.redirect('/admin/galeri');

    } catch (error) {
        console.log('Resim silinirken hata oluştu:', error);
        res.status(500).send('Resim silinirken bir hata oluştu.');
    }
};

