const OnlineUser = require('../models/OnlineUser');

const onlineTracking = async (req, res, next) => {
    try {
        if (!req.session.kullanici) {
            return next();
        }

        await OnlineUser.upsert({
            sessionId: req.sessionID,
            userId: req.session.kullanici.id,
            lastActiveAt: new Date()
        });

        next();

    } catch (error) {
        console.log('Çevrimiçi kullanıcı takip hatası:', error);
        next(error);
    }
};

module.exports = onlineTracking;