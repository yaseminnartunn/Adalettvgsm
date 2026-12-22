const User = require('../models/user');
const bcrypt = require('bcrypt');
const OnlineUser = require('../models/OnlineUser');

exports.kayit = async (req, res) => {
    try {
        const { ad, soyad, brans, telefon, email, sifre } = req.body;

        const mevcutKullanici = await User.findOne({ where: { email } });

        if (mevcutKullanici) {
            return res.status(400).send('Bu e-posta adresi zaten kayıtlı.');
        }

        const hashliSifre = await bcrypt.hash(sifre, 10);

        await User.create({
            ad,
            soyad,
            brans,
            telefon,
            email,
            sifre: hashliSifre
        });

        res.redirect('/giris');
    } catch (error) {
        console.log(error);
        res.status(500).send('Kayıt sırasında bir hata oluştu.');
    }
};

exports.giris = async (req, res) => {
    try {
        const { email, sifre, beniHatirla } = req.body;

        const kullanici = await User.findOne({ where: { email } });

        if (!kullanici) {
            return res.status(400).send('E-posta veya şifre hatalı.');
        }

        const sifreDogruMu = await bcrypt.compare(sifre, kullanici.sifre);

        if (!sifreDogruMu) {
            return res.status(400).send('E-posta veya şifre hatalı.');
        }

        req.session.kullanici = {
            id: kullanici.id,
            ad: kullanici.ad,
            rol: kullanici.rol
        };

        if (beniHatirla) {
            req.session.cookie.maxAge = 15 * 60 * 1000;
        } else {
            req.session.cookie.expires = false;
        }

        await OnlineUser.upsert({
            sessionId: req.sessionID,
            userId: kullanici.id,
            lastActiveAt: new Date()
        });

        if (kullanici.rol === 'admin') {
            res.redirect('/admin');
        } else {
            res.redirect('/');
        }
    } catch (error) {
        console.log(error);
        res.status(500).send('Giriş sırasında bir hata oluştu.');
    }
};

exports.cikis = async (req, res) => {
    try {
        await OnlineUser.destroy({
            where: {
                sessionId: req.sessionID
            }
        });

        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send('Çıkış yapılırken hata oluştu.');
            }

            res.clearCookie('connect.sid');
            res.redirect('/giris');
        });

    } catch (error) {
        console.log('Çıkış hatası:', error);
        res.status(500).send('Çıkış yapılırken bir hata oluştu.');
    }
};

exports.kullanicilariListele = async (req, res) => {
    const kullanicilar = await User.findAll({
        attributes: { exclude: ['sifre'] }
    });

    res.render('admin/kullanicilar', { kullanicilar: kullanicilar });
};