const Visit = require('../models/Visit');
const homePage = async (req, res) => {
    try {
        req.session.visitorTracked = true;

        const visitDate = new Date().toLocaleDateString('en-CA');

        await Visit.create({
            sessionId: req.sessionID,
            visitDate: visitDate
        });

        res.render('anasayfa' , {
            kullanici: req.session.kullanici
        });

    } catch (error) {
        console.log('Ziyaret kaydı hatası:', error);
        res.status(500).send('Ana sayfa açılırken bir hata oluştu.');
    }
};

module.exports = { homePage };