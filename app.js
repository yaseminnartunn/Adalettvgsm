const express = require('express');
const app = express();

const User = require('./models/user');
const Announcement = require('./models/Announcement');
const Category = require('./models/Category');
const Profession = require('./models/Profession');
const StudySet = require('./models/StudySet');
const Question = require('./models/Questions');
const QuestionOption = require('./models/QuestionOption');
const path = require('path');
const sequelize = require('./config/database');
app.set('views', path.join(__dirname, 'views'));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true })); 
app.use(express.static('public'));
app.use(express.json()); 

const PORT = 3001;

sequelize.sync()
    .then(async () => {
        console.log('Veritabanı tabloları oluşturuldu!');

        await kategorileriEkle();
        console.log('Kategoriler eklendi veya zaten mevcut.');

        await kadrolariEkle();
        console.log('Kadrolar eklendi veya zaten mevcut.');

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

const homePage= (req, res) => {
    res.render('anasayfa');
}

const homeRoutes = require('./routes/homeRoutes');
app.use('/', homeRoutes);
