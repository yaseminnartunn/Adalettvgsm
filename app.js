const express = require('express');
const app = express();
app.set('trust proxy', 1);
const session = require('express-session')

const userRoutes = require('./routes/user')
const { csrfSync } = require('csrf-sync');
const User = require('./models/user');
const Announcement = require('./models/Announcement');
const Category = require('./models/Category');
const Profession = require('./models/Profession');
const StudySet = require('./models/StudySet');
const Question = require('./models/Questions');
const QuestionOption = require('./models/QuestionOption');
const QuestionPackage = require('./models/QuestionPackage');
const Visit = require('./models/Visit');
const Gallery = require('./models/Gallery');
const OnlineUser = require('./models/OnlineUser');
const upload = require('./middleware/upload');
const uploadJson = require('./middleware/uploadJson');
const onlineTracking = require('./middleware/onlineTracking');
const { benzersizslugolstur } = require('./utils/slugOlustur');
const path = require('path');
const sequelize = require('./config/database');
app.set('views', path.join(__dirname, 'views'));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'adalettvgys-gizli-anahtar',
    resave: false,
    saveUninitialized: false
}));

app.use('/admin/resimEkle', (req, res, next) => {
    if (req.method === 'POST') {
        return upload.single('resim')(req, res, next);
    }
    next();
});

app.use('/admin/soruPaketiYukle', (req, res, next) => {
    if (req.method === 'POST') {
        return uploadJson.single('soruDosyasi')(req, res, (err) => {
            if (err) {
                return res.status(400).send(err.message);
            }
            next();
        });
    }
    next();
});

const { csrfSynchronisedProtection, generateToken } = csrfSync({
    getTokenFromRequest: (req) => req.body?._csrf
});

app.use(csrfSynchronisedProtection);

app.use(async (req, res, next) => {
    res.locals.csrfToken = generateToken(req);
    res.locals.kullanici = req.session.kullanici || null;
    res.locals.sonGaleriResmi = '/images/bg-2.png';
    res.locals.sidebarKadrolar = [];

    if (req.method === 'GET' && !req.path.includes('.')) {
        try {
            const sonResim = await Gallery.findOne({
                order: [['createdAt', 'DESC']],
                attributes: ['resimYolu']
            });
            if (sonResim && sonResim.resimYolu) {
                res.locals.sonGaleriResmi = sonResim.resimYolu;
            }
            if (req.session.kullanici) {
                res.locals.sidebarKadrolar = await Profession.findAll({
                    attributes: ['id', 'ad', 'slug'],
                    order: [['id', 'ASC']]
                });
            }
        } catch (err) {
            console.log('Locals yükleme hatası:', err.message);
        }
    }
    next();
});


app.use(onlineTracking);

const PORT = process.env.PORT || 3001;

User.hasMany(OnlineUser, { foreignKey: 'userId' });
OnlineUser.belongsTo(User, { foreignKey: 'userId' });

sequelize.sync()
    .then(async () => {
        console.log('Veritabanı tabloları oluşturuldu!');

        await kategorileriEkle();
        console.log('Kategoriler eklendi veya zaten mevcut.');

        await kadrolariEkle();
        console.log('Kadrolar eklendi veya zaten mevcut.');
        await eksikSluglariDoldur();
        console.log('Eksik slug alanları kontrol edildi.');

        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.log('Veritabanı hatası:', error);
    });


const kategorileriEkle = async () => {
    await Category.findOrCreate({
        where: { ad: 'Adalet Bakanlığı' }
    });

    await Category.findOrCreate({
        where: { ad: 'Ceza ve Tevkifevleri Genel Müdürlüğü' }
    });
};

const kadrolariEkle = async () => {
    const adalet = await Category.findOne({
        where: { ad: 'Adalet Bakanlığı' }
    });

    const ceza = await Category.findOne({
        where: { ad: 'Ceza ve Tevkifevleri Genel Müdürlüğü' }
    });

    if (!adalet || !ceza) {
        throw new Error('Ana kategoriler bulunamadı!');
    }

    const adaletKadrolari = [
        'Yazı İşleri Müdürlüğü',
        'Zabıt Kâtipliği',
        'Mübaşir',
        'Bilgi İşlem Müdürü'
    ];

    const cezaKadrolari = [
        'Ceza İnfaz Kurumu 2. Müdürlüğü',
        'İdare Memurluğu',
        'Ceza İnfaz ve Koruma Başmemuru',
        'Denetimli Serbestlik Müdür Yardımcılığı ve Şefliği'
    ];

    for (const kadro of adaletKadrolari) {
        await Profession.findOrCreate({
            where: {
                ad: kadro,
                CategoryId: adalet.id
            }
        });
    }

    for (const kadro of cezaKadrolari) {
        await Profession.findOrCreate({
            where: {
                ad: kadro,
                CategoryId: ceza.id
            }
        });
    }
};

const eksikSluglariDoldur = async () => {
    const hedefler = [
        { model: Category, alan: 'ad' },
        { model: Profession, alan: 'ad' },
        { model: StudySet, alan: 'baslik' },
        { model: QuestionPackage, alan: 'baslik' },
        { model: Announcement, alan: 'baslik' }
    ];

    for (const hedef of hedefler) {
        const kayitlar = await hedef.model.findAll({
            where: { slug: null }
        });

        for (const kayit of kayitlar) {
            kayit.slug = await benzersizslugolstur(hedef.model, kayit[hedef.alan], kayit.id);
            await kayit.save();
        }
    }
};

const homePage = (req, res) => {
    res.render('anasayfa');
}

const homeRoutes = require('./routes/homeRoutes');
app.use('/', homeRoutes);
app.use('/', userRoutes);
