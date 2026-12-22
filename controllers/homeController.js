const Visit = require('../models/Visit');
const Announcement = require('../models/Announcement');
const Gallery = require('../models/Gallery');
const Category = require('../models/Category');
const Profession = require('../models/Profession');
const QuestionPackage = require('../models/QuestionPackage');
const Question = require('../models/Questions');

const homePage = async (req, res) => {
    try {
        req.session.visitorTracked = true;

        const visitDate = new Date().toLocaleDateString('en-CA');

        await Visit.create({
            sessionId: req.sessionID,
            visitDate: visitDate
        });

        const duyurular = await Announcement.findAll({
            order: [['tarih', 'DESC']]
        });

        const resimler = await Gallery.findAll({
            order: [['createdAt', 'DESC']]
        });

        const kategoriler = await Category.findAll({
            include: [{ model: Profession }],
            order: [
                ['id', 'ASC'],
                [Profession, 'id', 'ASC']
            ]
        });

        const ornekPaketler = await QuestionPackage.findAll({
            where: { ornekMi: true },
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

        res.render('anasayfa', {
            kullanici: req.session.kullanici,
            duyurular: duyurular,
            resimler: resimler,
            kategoriler: kategoriler,
            ornekPaketler: ornekPaketler
        });

    } catch (error) {
        console.log('Ana sayfa yüklenirken hata oluştu:', error);
        res.status(500).send('Ana sayfa açılırken bir hata oluştu.');
    }
};

const acikUrlleriGetir = async (req) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const urller = [
        { loc: `${baseUrl}/`, baslik: 'Ana Sayfa', tur: 'Sayfa', changefreq: 'daily', priority: '1.0' }
    ];

    const duyurular = await Announcement.findAll({
        attributes: ['baslik', 'slug', 'updatedAt'],
        order: [['tarih', 'DESC']]
    });

    duyurular.forEach((duyuru) => {
        if (duyuru.slug) {
            urller.push({
                loc: `${baseUrl}/duyuru/${duyuru.slug}`,
                baslik: duyuru.baslik,
                tur: 'Duyuru',
                lastmod: duyuru.updatedAt.toISOString().split('T')[0],
                changefreq: 'weekly',
                priority: '0.8'
            });
        }
    });

    const ornekPaketler = await QuestionPackage.findAll({
        where: { ornekMi: true },
        include: [{ model: Question, attributes: ['tip'] }]
    });

    ornekPaketler.forEach((paket) => {
        if (!paket.slug) return;
        const tipler = new Set((paket.Questions || []).map((q) => q.tip));
        const lastmod = paket.updatedAt.toISOString().split('T')[0];

        if (tipler.has('cevapli')) {
            urller.push({ loc: `${baseUrl}/paket/${paket.slug}/cevapli`, baslik: `${paket.baslik} (Cevaplı Sorular)`, tur: 'Deneme', lastmod, changefreq: 'weekly', priority: '0.7' });
        }
        if (tipler.has('coktan_secmeli')) {
            urller.push({ loc: `${baseUrl}/paket/${paket.slug}/test`, baslik: `${paket.baslik} (Test)`, tur: 'Deneme', lastmod, changefreq: 'weekly', priority: '0.7' });
        }
        if (tipler.has('dogru_yanlis')) {
            urller.push({ loc: `${baseUrl}/paket/${paket.slug}/dogru-yanlis`, baslik: `${paket.baslik} (Doğru-Yanlış)`, tur: 'Deneme', lastmod, changefreq: 'weekly', priority: '0.7' });
        }
    });

    return urller;
};

const sitemap = async (req, res) => {
    try {
        const urller = await acikUrlleriGetir(req);

        const xmlSatirlari = urller.map((u) => {
            const lastmodEtiketi = u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : '';
            return `  <url>\n    <loc>${u.loc}</loc>${lastmodEtiketi}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`;
        }).join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlSatirlari}\n</urlset>`;

        res.header('Content-Type', 'application/xml; charset=utf-8');
        res.send(xml);
    } catch (error) {
        console.log('Sitemap oluşturulurken hata oluştu:', error);
        res.status(500).send('Sitemap oluşturulamadı.');
    }
};

const siteHaritasiSayfasi = async (req, res) => {
    try {
        const urller = await acikUrlleriGetir(req);
        res.render('user/siteHaritasi', { urller: urller });
    } catch (error) {
        console.log('Site haritası sayfası yüklenirken hata oluştu:', error);
        res.status(500).send('Site haritası yüklenemedi.');
    }
};

module.exports = { homePage, sitemap, siteHaritasiSayfasi };
