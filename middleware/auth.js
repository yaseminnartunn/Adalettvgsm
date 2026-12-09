const girisKontrol = (req, res, next) => {
    if(!req.session.kullanici) {
        return res.redirect('/giris');
    }
    next();
};

const adminKontrol = (req, res, next) => {
    if(!req.session.kullanici || req.session.kullanici.rol !== 'admin') {
        return res.redirect('/giris');
    }
    next();
};



const userKontrol = (req, res, next) => {
    if(!req.session.kullanici || req.session.kullanici.rol !== 'user') {
        return res.redirect('/giris');
    }
    next();
};

module.exports = {
    girisKontrol,
    adminKontrol,
    userKontrol
};